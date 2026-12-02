const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { verifyToken, requireAdmin, recordAudit } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

// 1. SOO SAARISTA DHAMMAAN BUUGAAGTA & NUQULLADOODA (Admin & Librarian)
router.get('/', verifyToken, async (req, res) => {
  try {
    const books = await prisma.book.findMany({
      include: { copies: { orderBy: { accessionNumber: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Cilad soo saarista buugaagta.' });
  }
});

// 2. ABUURISTA BUUG CUSUB EE CATALOG-GA (Admin Only)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  const { isbn, title, author, publisher, publicationYear, edition, category, subject, language, description } = req.body;
  try {
    const book = await prisma.book.create({
      data: {
        isbn,
        title,
        author,
        publisher,
        publicationYear: publicationYear ? Number(publicationYear) : null,
        edition,
        category,
        subject,
        language: language || 'English',
        description,
      },
    });
    await recordAudit(req.user.id, req.user.role, 'CREATE_BOOK', `Buug cusub lagu daray catalog-ga: ${title}`, isbn);
    res.status(201).json(book);
  } catch (error) {
    res.status(400).json({ error: 'ISBN-kan horay ayuu ugu jiray catalog-ga.' });
  }
});

// 3. KU DARISTA NUQUL JIREED (Physical Copy - e.g. RSU-001) (Admin Only)
router.post('/:bookId/copies', verifyToken, requireAdmin, async (req, res) => {
  const { bookId } = req.params;
  const { accessionNumber, barcode, shelfLocation, condition } = req.body;
  try {
    const copy = await prisma.bookCopy.create({
      data: {
        bookId,
        accessionNumber,
        barcode,
        shelfLocation,
        condition: condition || 'Good',
        status: 'AVAILABLE',
      },
    });
    await recordAudit(req.user.id, req.user.role, 'CREATE_COPY', `Nuqul cusub la diiwaangeliyay: ${accessionNumber}`, accessionNumber);
    res.status(201).json(copy);
  } catch (error) {
    res.status(400).json({ error: 'Accession Number-kan horay ayuu u jiray.' });
  }
});

// 4. BEDDELIDDA XAALADDA NUQULKA (Available, Damaged, Lost, Maintenance) (Admin Only)
router.patch('/copies/:copyId/status', verifyToken, requireAdmin, async (req, res) => {
  const { copyId } = req.params;
  const { status, condition } = req.body;
  try {
    const updated = await prisma.bookCopy.update({
      where: { id: copyId },
      data: { status, ...(condition ? { condition } : {}) },
    });
    await recordAudit(req.user.id, req.user.role, 'UPDATE_COPY_STATUS', `Nuqulka ${updated.accessionNumber} laga dhigay ${status}`, updated.accessionNumber);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: 'Lama beddeli karo xaaladda nuqulkan.' });
  }
});

module.exports = router;
