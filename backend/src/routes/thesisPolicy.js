const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { verifyToken, requireAdmin, recordAudit } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

// 1. THESIS & RESEARCH RECORDS (Admin & Librarian)
router.get('/theses', verifyToken, async (req, res) => {
  const theses = await prisma.thesisRecord.findMany({
    include: { faculty: true, department: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(theses);
});

router.post('/theses', verifyToken, async (req, res) => {
  const { thesisTitle, studentIdNumber, studentFullName, supervisorName, academicYear, facultyId, departmentId, batch, researchTopic, accessionNumber, shelfLocation, notes } = req.body;
  try {
    const t = await prisma.thesisRecord.create({
      data: {
        thesisTitle, studentIdNumber, studentFullName, supervisorName, academicYear,
        facultyId, departmentId, batch, researchTopic, accessionNumber, shelfLocation, notes,
        registeredBy: req.user.fullName,
      },
    });
    await recordAudit(req.user.id, req.user.role, 'REGISTER_THESIS', `Thesis la diiwaangeliyay: ${thesisTitle}`, accessionNumber);
    res.status(201).json(t);
  } catch (e) {
    res.status(400).json({ error: 'Accession Number-kan Thesis horay ayuu u jiray.' });
  }
});

router.put('/theses/:id', verifyToken, async (req, res) => {
  const { thesisTitle, studentFullName, supervisorName, academicYear, batch, researchTopic, shelfLocation, notes } = req.body;
  try {
    const updated = await prisma.thesisRecord.update({
      where: { id: req.params.id },
      data: { thesisTitle, studentFullName, supervisorName, academicYear, batch, researchTopic, shelfLocation, notes },
    });
    await recordAudit(req.user.id, req.user.role, 'EDIT_THESIS', `Thesis wax laga beddelay: ${thesisTitle}`, updated.accessionNumber);
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: 'Cilad wax ka beddelka Thesis-ka.' });
  }
});

// 2. CONFIGURABLE BORROWING POLICIES (Admin Only Update, Both Read)
router.get('/policies', verifyToken, async (req, res) => {
  const policies = await prisma.borrowingPolicy.findMany({ orderBy: { borrowerType: 'asc' } });
  res.json(policies);
});

router.put('/policies/:id', verifyToken, requireAdmin, async (req, res) => {
  const { maxBooks, borrowDays, maxRenewals } = req.body;
  const updated = await prisma.borrowingPolicy.update({
    where: { id: req.params.id },
    data: { maxBooks: Number(maxBooks), borrowDays: Number(borrowDays), maxRenewals: Number(maxRenewals), effectiveDate: new Date() },
  });
  await recordAudit(req.user.id, req.user.role, 'UPDATE_POLICY', `Xeerka ${updated.borrowerType} laga dhigay ${maxBooks} buug / ${borrowDays} maalmood`, updated.borrowerType);
  res.json(updated);
});

module.exports = router;
