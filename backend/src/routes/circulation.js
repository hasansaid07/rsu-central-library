const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { verifyToken, recordAudit } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

// 1. STUDENT BORROWING (With Policy Check, Responsible Person Snapshot & Multiple Copies)
router.post('/student/borrow', verifyToken, async (req, res) => {
  const { studentId, responsibleId, copyIds, notes } = req.body;
  if (!copyIds || copyIds.length === 0) return res.status(400).json({ error: 'Dooro ugu yaraan hal nuqul.' });

  try {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    const staff = await prisma.staffDirectory.findUnique({ where: { id: responsibleId } });
    const policy = await prisma.borrowingPolicy.findUnique({ where: { borrowerType: 'STUDENT' } });

    if (!student || !staff) return res.status(400).json({ error: 'Ardayga ama Mas’uulka lama helin.' });

    // Hubi Policy-ga (Max Books)
    const activeCount = await prisma.studentBorrowingItem.count({
      where: { transaction: { studentId: student.id }, status: 'BORROWED' },
    });
    if (activeCount + copyIds.length > policy.maxBooks) {
      return res.status(400).json({ error: `Xeerka Ardayda wuxuu oggol yahay ugu badnaan ${policy.maxBooks} buug.` });
    }

    // Hubi in nuqulladu AVAILABLE yihiin
    const copies = await prisma.bookCopy.findMany({ where: { id: { in: copyIds }, status: 'AVAILABLE' } });
    if (copies.length !== copyIds.length) {
      return res.status(400).json({ error: 'Mid ka mid ah nuqullada lama heli karo hadda.' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + policy.borrowDays);
    const txNum = `STU-${Date.now().toString().slice(-6)}`;

    const tx = await prisma.$transaction(async (prismaTx) => {
      const created = await prismaTx.studentBorrowing.create({
        data: {
          transactionNumber: txNum,
          studentId: student.id,
          responsibleName: staff.fullName,
          responsibleTitle: staff.title,
          responsiblePhone: staff.phone,
          dueDate,
          appliedMaxBooks: policy.maxBooks,
          appliedPeriodDays: policy.borrowDays,
          notes,
          registeredBy: req.user.fullName,
          items: { create: copyIds.map((cId) => ({ copyId: cId, status: 'BORROWED' })) },
        },
      });
      await prismaTx.bookCopy.updateMany({ where: { id: { in: copyIds } }, data: { status: 'BORROWED' } });
      return created;
    });

    await recordAudit(req.user.id, req.user.role, 'STUDENT_BORROW', `Amaah arday (${student.studentId}): ${copyIds.length} buug`, txNum);
    res.status(201).json({ message: 'Amaahda ardayga si guul ah ayaa loo diiwaangeliyay!', transaction: tx });
  } catch (e) {
    res.status(500).json({ error: 'Cilad ayaa ka dhacday diiwaangelinta amaahda.' });
  }
});

// 2. TEACHER BORROWING (Independent, No Responsible Person)
router.post('/teacher/borrow', verifyToken, async (req, res) => {
  const { teacherId, copyIds, notes } = req.body;
  if (!copyIds || copyIds.length === 0) return res.status(400).json({ error: 'Dooro ugu yaraan hal nuqul.' });

  try {
    const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } });
    const policy = await prisma.borrowingPolicy.findUnique({ where: { borrowerType: 'TEACHER' } });
    if (!teacher) return res.status(400).json({ error: 'Macallinka lama helin.' });

    const activeCount = await prisma.teacherBorrowingItem.count({
      where: { transaction: { teacherId: teacher.id }, status: 'BORROWED' },
    });
    if (activeCount + copyIds.length > policy.maxBooks) {
      return res.status(400).json({ error: `Xeerka Macallimiinta wuxuu oggol yahay ugu badnaan ${policy.maxBooks} buug.` });
    }

    const copies = await prisma.bookCopy.findMany({ where: { id: { in: copyIds }, status: 'AVAILABLE' } });
    if (copies.length !== copyIds.length) {
      return res.status(400).json({ error: 'Mid ka mid ah nuqullada lama heli karo hadda.' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + policy.borrowDays);
    const txNum = `TCH-${Date.now().toString().slice(-6)}`;

    const tx = await prisma.$transaction(async (prismaTx) => {
      const created = await prismaTx.teacherBorrowing.create({
        data: {
          transactionNumber: txNum,
          teacherId: teacher.id,
          dueDate,
          appliedMaxBooks: policy.maxBooks,
          appliedPeriodDays: policy.borrowDays,
          notes,
          registeredBy: req.user.fullName,
          items: { create: copyIds.map((cId) => ({ copyId: cId, status: 'BORROWED' })) },
        },
      });
      await prismaTx.bookCopy.updateMany({ where: { id: { in: copyIds } }, data: { status: 'BORROWED' } });
      return created;
    });

    await recordAudit(req.user.id, req.user.role, 'TEACHER_BORROW', `Amaah macallin (${teacher.teacherId}): ${copyIds.length} buug`, txNum);
    res.status(201).json({ message: 'Amaahda macallinka si guul ah ayaa loo diiwaangeliyay!', transaction: tx });
  } catch (e) {
    res.status(500).json({ error: 'Cilad ayaa ka dhacday amaahda macallinka.' });
  }
});

// 3. SOO SAARISTA DHAMMAAN AMAAHDA ARDAYDA & MACALLIMIINTA
router.get('/records', verifyToken, async (req, res) => {
  const [studentTx, teacherTx] = await Promise.all([
    prisma.studentBorrowing.findMany({
      include: { student: { include: { faculty: true } }, items: { include: { copy: { include: { book: true } } } }, followups: true },
      orderBy: { borrowDate: 'desc' },
    }),
    prisma.teacherBorrowing.findMany({
      include: { teacher: { include: { faculty: true } }, items: { include: { copy: { include: { book: true } } } }, followups: true },
      orderBy: { borrowDate: 'desc' },
    }),
  ]);
  res.json({ studentTx, teacherTx });
});

// 4. SOO CELINTA BUUGGA (Partial Return + Damaged Condition Handling)
router.post('/return/:type/:itemId', verifyToken, async (req, res) => {
  const { type, itemId } = req.params; // type: "student" or "teacher"
  const { isDamaged, returnNotes } = req.body;
  const newCopyStatus = isDamaged ? 'DAMAGED' : 'AVAILABLE';
  const itemStatus = isDamaged ? 'DAMAGED' : 'RETURNED';

  try {
    if (type === 'student') {
      const item = await prisma.studentBorrowingItem.update({
        where: { id: itemId },
        data: { status: itemStatus, returnDate: new Date(), returnedBy: req.user.fullName, returnNotes },
        include: { copy: true },
      });
      await prisma.bookCopy.update({ where: { id: item.copyId }, data: { status: newCopyStatus, condition: isDamaged ? 'Damaged' : 'Good' } });
      await recordAudit(req.user.id, req.user.role, 'STUDENT_RETURN', `Nuqulka ${item.copy.accessionNumber} waa la celiyay (${itemStatus})`, item.copy.accessionNumber);
    } else {
      const item = await prisma.teacherBorrowingItem.update({
        where: { id: itemId },
        data: { status: itemStatus, returnDate: new Date(), returnedBy: req.user.fullName, returnNotes },
        include: { copy: true },
      });
      await prisma.bookCopy.update({ where: { id: item.copyId }, data: { status: newCopyStatus, condition: isDamaged ? 'Damaged' : 'Good' } });
      await recordAudit(req.user.id, req.user.role, 'TEACHER_RETURN', `Nuqulka ${item.copy.accessionNumber} waa la celiyay (${itemStatus})`, item.copy.accessionNumber);
    }
    res.json({ message: isDamaged ? 'Buugga waa la celiyay, waxaana loo calaamadeeyay DAMAGED si Admin u hubiyo.' : 'Buugga si guul ah ayaa loo soo celiyay!' });
  } catch (e) {
    res.status(400).json({ error: 'Cilad soo celinta buugga.' });
  }
});

router.post('/overdue-action', verifyToken, async (req, res) => {
  const { studentBorrowingId, teacherBorrowingId, actionTaken, promisedReturnDate, notes, isCaseClosed } = req.body;
  const f = await prisma.borrowingFollowup.create({
    data: {
      studentBorrowingId: studentBorrowingId || null,
      teacherBorrowingId: teacherBorrowingId || null,
      actionTaken,
      promisedReturnDate: promisedReturnDate ? new Date(promisedReturnDate) : null,
      notes,
      isCaseClosed: Boolean(isCaseClosed),
      recordedBy: req.user.fullName,
    },
  });
  await recordAudit(req.user.id, req.user.role, 'OVERDUE_ACTION', `Dabagal Overdue: ${actionTaken}`, f.id);
  res.status(201).json(f);
});

module.exports = router;
