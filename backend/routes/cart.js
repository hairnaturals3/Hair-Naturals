const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { findOne, findById, insert, updateById } = require('../utils/db');
const { protect } = require('../middleware/auth');

/** Get or create a cart for the user */
const getOrCreateCart = async (userId) => {
  let cart = await findOne('carts', c => c.userId === userId);
  if (!cart) {
    cart = await insert('carts', { _id: uuidv4(), userId, items: [] });
  }
  return cart;
};

/** Compute cart totals */
const withTotals = (cart) => ({
  ...cart,
  totalItems: cart.items.reduce((s, i) => s + i.quantity, 0),
  totalPrice: cart.items.reduce((s, i) => s + i.price * i.quantity, 0),
});

// ── GET /api/cart ──
router.get('/', protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json({ success: true, cart: withTotals(cart) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/cart — add item ──
router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await findById('products', productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.stock < quantity)
      return res.status(400).json({ success: false, message: 'Insufficient stock' });

    const cart = await getOrCreateCart(req.user._id);
    const items = [...cart.items];

    const existingIdx = items.findIndex(i => i.productId === productId);
    if (existingIdx > -1) {
      items[existingIdx] = { ...items[existingIdx], quantity: items[existingIdx].quantity + quantity };
    } else {
      items.push({
        _id:       uuidv4(),
        productId,
        name:      product.name,
        price:     product.price,
        emoji:     product.emoji,
        image:     product.image || null,
        quantity,
      });
    }

    const updated = await updateById('carts', cart._id, { items });
    res.json({ success: true, cart: withTotals(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/cart/:itemId — update quantity ──
router.put('/:itemId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart  = await getOrCreateCart(req.user._id);
    let items = [...cart.items];

    const idx = items.findIndex(i => i._id === req.params.itemId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Item not in cart' });

    if (Number(quantity) <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx] = { ...items[idx], quantity: Number(quantity) };
    }

    const updated = await updateById('carts', cart._id, { items });
    res.json({ success: true, cart: withTotals(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/cart/:itemId — remove one item ──
router.delete('/:itemId', protect, async (req, res) => {
  try {
    const cart  = await getOrCreateCart(req.user._id);
    const items = cart.items.filter(i => i._id !== req.params.itemId);
    const updated = await updateById('carts', cart._id, { items });
    res.json({ success: true, cart: withTotals(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/cart — clear entire cart ──
router.delete('/', protect, async (req, res) => {
  try {
    const cart    = await getOrCreateCart(req.user._id);
    const updated = await updateById('carts', cart._id, { items: [] });
    res.json({ success: true, cart: withTotals(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
