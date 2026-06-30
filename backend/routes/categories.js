/**
 * categories.js – Category management (with image upload support)
 * Mount at: /api/categories
 */

const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { find, findById, insert, updateById, deleteById } = require('../utils/db');
const { protect, adminOnly } = require('../middleware/auth');

// ── GET /api/categories — public ──
router.get('/', async (req, res) => {
  try {
    const categories = (await find('categories')).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    res.json({ success: true, count: categories.length, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/categories — admin only ──
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { value, label, image } = req.body;
    if (!value || !label)
      return res.status(400).json({ success: false, message: 'Category value and label are required' });

    const category = await insert('categories', { _id: uuidv4(), value, label, image: image || null });
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── PUT /api/categories/:id — admin only ──
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updated = await updateById('categories', req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/categories/:id — admin only ──
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await deleteById('categories', req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
