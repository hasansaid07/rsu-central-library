const express = require('express');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { verifyToken, requireAdmin, recordAudit } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

// 1. REAL-TIME DASHBOARD STATISTICS (12 Metrics)
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const now = new Date();
    const [
      totalTitles,
      totalCopies,
      availableCopies,
      borrowedCopies,
      totalStudents,
      totalTeachers,
      totalLibrarians,
      currentStudentBorrowings,
      currentTeacherBorrowings,
      overdueStudent,
      overdueTeacher,
      totalTheses,
      recentActivities,
    ] = await Promise.all([
      prisma.book.count(),
      prisma.bookCopy.count(),
      prisma.bookCopy.count({ where: { status: 'AVAILABLE' } }),
      prisma.bookCopy.count({ where: { status: 'BORROWED' } }),
      prisma.student.count({ where: { isActive: true } }),
      prisma.teacher.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: 'LIBRARIAN' } }),
      prisma.studentBorrowingItem.count({ where: { status: 'BORROWED' } }),
      prisma.teacherBorrowingItem.count({ where: { status: 'BORROWED' } }),
      prisma.studentBorrowing.count({
        where: { dueDate: { lt: now }, items: { some: { status: 'BORROWED' } } },
      }),
      prisma.teacherBorrowing.count({
        where: { dueDate: { lt: now }, items: { some: { status: 'BORROWED' } } },
      }),
      prisma.thesisRecord.count(),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8, include: { user: { select: { fullName: true } } } }),
    ]);

    res.json({
      totalTitles,
      totalCopies,
      availableCopies,
      borrowedCopies,
      totalStudents,
      totalTeachers,
      totalLibrarians,
      currentStudentBorrowings,
      currentTeacherBorrowings,
      overdueBooks: overdueStudent + overdueTeacher,
      totalTheses,
      recentActivities,
    });
  } catch (error) {
    res.status(500).json({ error: 'Cilad tirakoobka dashboard-ka.' });
  }
});

// 2. LIBRARIAN ACCOUNT MANAGEMENT (Admin Only)
router.get('/librarians', verifyToken, requireAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, fullName: true, username: true, role: true, phone: true, status: true, lastLogin: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

router.post('/librarians', verifyToken, requireAdmin, async (req, res) => {
  const { fullName, username, password, phone, role } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const created = await prisma.user.create({
      data: { fullName, username, passwordHash, phone, role: role === 'ADMIN' ? 'ADMIN' : 'LIBRARIAN' },
    });
    await recordAudit(req.user.id, req.user.role, 'CREATE_ACCOUNT', `Akoon cusub loo abuuray: ${fullName} (${username})`, username);
    res.status(201).json({ message: 'Akoonka si guul ah ayaa loo abuuray!', user: created });
  } catch (error) {
    res.status(400).json({ error: 'Username-kan horay ayuu u jiray.' });
  }
});

router.post('/librarians/:id/toggle', verifyToken, requireAdmin, async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: 'Akoonka lama helin.' });
  const newStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  await prisma.user.update({ where: { id: target.id }, data: { status: newStatus } });
  await recordAudit(req.user.id, req.user.role, 'TOGGLE_ACCOUNT', `Xaaladda ${target.username} laga dhigay ${newStatus}`, target.username);
  res.json({ message: `Akoonka waxaa laga dhigay ${newStatus}` });
});

router.post('/librarians/:id/reset-password', verifyToken, requireAdmin, async (req, res) => {
  const { newPassword } = req.body;
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const target = await prisma.user.update({ where: { id: req.params.id }, data: { passwordHash } });
  await recordAudit(req.user.id, req.user.role, 'RESET_PASSWORD', `Password-ka loo beddelay ${target.username}`, target.username);
  res.json({ message: 'Password-ka si guul ah ayaa loo beddelay!' });
});

// 3. FACULTIES & DEPARTMENTS
router.get('/faculties', verifyToken, async (req, res) => {
  const faculties = await prisma.faculty.findMany({ include: { departments: true }, orderBy: { name: 'asc' } });
  res.json(faculties);
});

router.post('/faculties', verifyToken, requireAdmin, async (req, res) => {
  try {
    const f = await prisma.faculty.create({ data: { name: req.body.name } });
    await recordAudit(req.user.id, req.user.role, 'CREATE_FACULTY', `Kulliyad cusub: ${f.name}`, f.name);
    res.status(201).json(f);
  } catch (e) {
    res.status(400).json({ error: 'Kulliyaddan horay ayay u jirtay.' });
  }
});

router.post('/departments', verifyToken, requireAdmin, async (req, res) => {
  try {
    const d = await prisma.department.create({ data: { name: req.body.name, facultyId: req.body.facultyId } });
    await recordAudit(req.user.id, req.user.role, 'CREATE_DEPARTMENT', `Waax cusub: ${d.name}`, d.name);
    res.status(201).json(d);
  } catch (e) {
    res.status(400).json({ error: 'Waaxdan horay ayay kulliyaddan ugu jirtay.' });
  }
});

// 4. RESPONSIBLE PERSON DIRECTORY (Admin Managed, Both Read)
router.get('/staff', verifyToken, async (req, res) => {
  const staff = await prisma.staffDirectory.findMany({
    include: { faculty: true, department: true },
    orderBy: { fullName: 'asc' },
  });
  res.json(staff);
});

router.post('/staff', verifyToken, requireAdmin, async (req, res) => {
  const { staffId, fullName, title, facultyId, departmentId, phone } = req.body;
  try {
    const s = await prisma.staffDirectory.create({
      data: { staffId, fullName, title, facultyId: facultyId || null, departmentId: departmentId || null, phone },
    });
    await recordAudit(req.user.id, req.user.role, 'CREATE_STAFF', `Mas'uul cusub la daray: ${fullName} (${title})`, staffId);
    res.status(201).json(s);
  } catch (e) {
    res.status(400).json({ error: 'Staff ID-gan horay ayuu u jiray.' });
  }
});

// 5. STUDENTS & TEACHERS (Both Admin & Librarian)
router.get('/students', verifyToken, async (req, res) => {
  const students = await prisma.student.findMany({
    where: { isActive: true },
    include: { faculty: true, department: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(students);
});

router.post('/students', verifyToken, async (req, res) => {
  const { studentId, firstName, middleName, lastName, gender, facultyId, departmentId, shift, academicYear, batch, phone } = req.body;
  try {
    const st = await prisma.student.create({
      data: { studentId, firstName, middleName, lastName, gender, facultyId, departmentId, shift, academicYear, batch, phone },
    });
    await recordAudit(req.user.id, req.user.role, 'REGISTER_STUDENT', `Arday la diiwaangeliyay: ${firstName} ${lastName}`, studentId);
    res.status(201).json(st);
  } catch (e) {
    res.status(400).json({ error: 'Student ID-gan horay ayuu u diiwaangashanaa.' });
  }
});

router.delete('/students/:id', verifyToken, async (req, res) => {
  const st = await prisma.student.update({ where: { id: req.params.id }, data: { isActive: false } });
  await recordAudit(req.user.id, req.user.role, 'DELETE_STUDENT', `Arday laga saaray liiska firfircoon: ${st.studentId}`, st.studentId);
  res.json({ message: 'Ardayga si ammaan ah ayaa looga saaray liiska firfircoon.' });
});

router.get('/teachers', verifyToken, async (req, res) => {
  const teachers = await prisma.teacher.findMany({
    where: { isActive: true },
    include: { faculty: true, department: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(teachers);
});

router.post('/teachers', verifyToken, async (req, res) => {
  const { teacherId, fullName, facultyId, departmentId, phone, shift } = req.body;
  try {
    const tc = await prisma.teacher.create({
      data: { teacherId, fullName, facultyId, departmentId, phone, shift },
    });
    await recordAudit(req.user.id, req.user.role, 'REGISTER_TEACHER', `Macallin la diiwaangeliyay: ${fullName}`, teacherId);
    res.status(201).json(tc);
  } catch (e) {
    res.status(400).json({ error: 'Teacher ID-gan horay ayuu u diiwaangashanaa.' });
  }
});

router.delete('/teachers/:id', verifyToken, async (req, res) => {
  const tc = await prisma.teacher.update({ where: { id: req.params.id }, data: { isActive: false } });
  await recordAudit(req.user.id, req.user.role, 'DELETE_TEACHER', `Macallin laga saaray liiska firfircoon: ${tc.teacherId}`, tc.teacherId);
  res.json({ message: 'Macallinka si ammaan ah ayaa looga saaray liiska.' });
});

module.exports = router;
