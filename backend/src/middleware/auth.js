const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. Hubinta Token-ka (Authenticated User)
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Gelitaan lama oggola. Token ayaa maqan.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Akoonkaagu waa xiran yahay (Inactive).' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token-ku wuu dhacay ama waa khalad.' });
  }
};

// 2. Xayiraadda Admin-ka oo keliya (Librarians lagama oggola)
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      error: 'Awood uma lihid tallaabadaan. Kaliya Administrator-ka ayaa loo oggol yahay.',
    });
  }
  next();
};

// 3. Diiwaangelinta Dhaqdhaqaaqa (Audit Logs)
const recordAudit = async (userId, userRole, action, description, recordReference = null) => {
  try {
    await prisma.auditLog.create({
      data: { userId, userRole, action, description, recordReference },
    });
  } catch (e) {
    console.error('Audit Log Error:', e.message);
  }
};

module.exports = { verifyToken, requireAdmin, recordAudit };
