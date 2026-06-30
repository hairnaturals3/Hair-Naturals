const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const { find, findOne, findById, insert, updateById } = require('../utils/db');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const safeUser = (u) => {
  if (!u) return null;
  const { password: _, ...rest } = u;
  return rest;
};

// ── POST /api/auth/register ──
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { name, email, password } = req.body;

    if (await findOne('users', u => u.email === email))
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const hashedPwd = await bcrypt.hash(password, 12);
    const user = await insert('users', {
      _id:      uuidv4(),
      name:     name.trim(),
      email,
      password: hashedPwd,
      phone:    '',
      address:  {},
      role:     'user',
      wishlist: [],
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user:  safeUser(user),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/login ──
router.post('/login', [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { email, password } = req.body;
    const user = await findOne('users', u => u.email === email);
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    res.json({
      success: true,
      token: generateToken(user._id),
      user:  safeUser(user),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/auth/me ──
router.get('/me', protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

// ── PUT /api/auth/profile ──
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = {};
    if (req.body.name)    updates.name    = req.body.name.trim();
    if (req.body.phone)   updates.phone   = req.body.phone;
    if (req.body.address) updates.address = req.body.address;

    if (req.body.password) {
      if (req.body.password.length < 6)
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      updates.password = await bcrypt.hash(req.body.password, 12);
    }

    const updated = await updateById('users', req.user._id, updates);
    if (!updated) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, user: safeUser(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
