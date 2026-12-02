require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { verifyToken, requireAdmin, recordAudit } = require('./middleware/auth');

const prisma = new PrismaClient();
const app = express();

// Amniga Guud
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL, 'http://localhost:3000', 'http://localhost:3001'] : '*' }));
app.use(express.json());

// Difaaca isku-dayga login-ka badan (Brute-force protection)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Isku-day login oo badan ayaad samaysay. Sug 15 daqiiqo.' },
});

// 1. LOGIN ROUTE
app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: 'Username ama Password waa khalad.' });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Akoonkan waa la joojiyay. La xiriir Admin-ka.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Username ama Password waa khalad.' });
    }

    // Cusboonaysii Last Login & Audit Log
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    await recordAudit(user.id, user.role, 'LOGIN', `${user.fullName} ayaa soo galay nidaamka`, user.username);

    const token = jwt.sign(
      { id: user.id, role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Cilad ayaa ka dhacday server-ka.' });
  }
});

// 2. LOGOUT AUDIT ROUTE
app.post('/api/auth/logout', verifyToken, async (req, res) => {
  await recordAudit(req.user.id, req.user.role, 'LOGOUT', `${req.user.fullName} ayaa ka baxay nidaamka`, req.user.username);
  res.json({ message: 'Si ammaan ah ayaad uga baxday.' });
});

const adminDataRoutes = require('./routes/adminData');
app.use('/api/university', adminDataRoutes);
const bookRoutes = require('./routes/books');
app.use('/api/books', bookRoutes);
const circulationRoutes = require('./routes/circulation');
app.use('/api/circulation', circulationRoutes);
const thesisPolicyRoutes = require('./routes/thesisPolicy');
app.use('/api/research', thesisPolicyRoutes);

// 3. HUBINTA AKOONKA HADDA KU JIRA (/api/auth/me)
app.get('/api/auth/me', verifyToken, (req, res) => {
  res.json({
    id: req.user.id,
    fullName: req.user.fullName,
    username: req.user.username,
    role: req.user.role,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`RSU Central Library Server wuxuu ka shaqeynayaa port ${PORT}`);
});
