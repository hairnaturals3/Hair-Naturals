const express = require('express');
const router  = express.Router();
const { find, findById, updateById } = require('../utils/db');
const { protect, adminOnly } = require('../middleware/auth');

// ── GET /api/users — admin: all users ──
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = (await find('users'))
      .map(({ password: _, ...u }) => u)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/users/wishlist/:productId — toggle wishlist ──
router.put('/wishlist/:productId', protect, async (req, res) => {
  try {
    const user = await findById('users', req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const wishlist = user.wishlist || [];
    const idx      = wishlist.indexOf(req.params.productId);
    const updated  = idx > -1
      ? wishlist.filter(id => id !== req.params.productId)
      : [...wishlist, req.params.productId];

    await updateById('users', req.user._id, { wishlist: updated });
    res.json({ success: true, wishlist: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
