const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email and message required' });
    }

    // Lưu vào database
    const contact = await prisma.contact.create({
      data: { name, email, message }
    });

    console.log('Contact message saved:', contact);

    return res.json({ 
      ok: true, 
      message: 'Cảm ơn! Tin nhắn của bạn đã được gửi.',
      id: contact.id 
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contact - Xem tất cả tin nhắn (có thể thêm auth cho admin)
router.get('/', async (req, res) => {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({ contacts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;