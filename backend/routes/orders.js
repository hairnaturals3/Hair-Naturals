const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { find, findById, findOne, insert, updateById } = require('../utils/db');
const { protect, adminOnly } = require('../middleware/auth');

// ── POST /api/orders — place order from cart ──
router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'COD' } = req.body;
    if (!shippingAddress)
      return res.status(400).json({ success: false, message: 'Shipping address is required' });

    const requiredFields = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'pincode'];
    const missing = requiredFields.filter(f => !shippingAddress[f] || !String(shippingAddress[f]).trim());
    if (missing.length)
      return res.status(400).json({ success: false, message: `Missing required address fields: ${missing.join(', ')}` });

    const cart = await findOne('carts', c => c.userId === req.user._id);
    if (!cart || !cart.items || cart.items.length === 0)
      return res.status(400).json({ success: false, message: 'Cart is empty' });

    // Validate stock for all items
    for (const item of cart.items) {
      const product = await findById('products', item.productId);
      if (!product)
        return res.status(400).json({ success: false, message: `Product "${item.name}" no longer exists` });
      if (product.stock < item.quantity)
        return res.status(400).json({ success: false, message: `Insufficient stock for "${item.name}"` });
    }

    const itemsPrice   = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice >= 999 ? 0 : 99;
    const totalPrice   = itemsPrice + shippingPrice;

    const order = await insert('orders', {
      _id:            uuidv4(),
      userId:         req.user._id,
      userName:       req.user.name,
      items:          cart.items.map(i => ({
        productId: i.productId,
        name:      i.name,
        price:     i.price,
        emoji:     i.emoji,
        image:     i.image || null,
        quantity:  i.quantity,
      })),
      shippingAddress,
      paymentMethod,
      paymentStatus:  'pending',
      itemsPrice,
      shippingPrice,
      totalPrice,
      status:         'placed',
      statusHistory:  [{ status: 'placed', note: 'Order placed successfully', timestamp: new Date().toISOString() }],
      deliveredAt:    null,
      trackingId:     null,
    });

    // Deduct stock from products
    for (const item of cart.items) {
      const product = await findById('products', item.productId);
      if (product) {
        await updateById('products', item.productId, { stock: product.stock - item.quantity });
      }
    }

    // Clear the cart
    await updateById('carts', cart._id, { items: [] });

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders/my — user's orders ──
router.get('/my', protect, async (req, res) => {
  try {
    const orders = (await find('orders', o => o.userId === req.user._id))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders/:id — single order (owner or admin) ──
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await findById('orders', req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.userId !== req.user._id && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Access denied' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders — admin: all orders ──
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = (await find('orders'))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/orders/:id/status — admin: update status ──
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await findById('orders', req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const validStatuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status value' });

    const newHistory = [
      ...(order.statusHistory || []),
      { status, note: note || `Status updated to ${status}`, timestamp: new Date().toISOString() },
    ];

    const updates = { status, statusHistory: newHistory };
    if (status === 'delivered') updates.deliveredAt = new Date().toISOString();

    const updated = await updateById('orders', req.params.id, updates);
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/orders/:id/cancel — user cancel ──
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await findById('orders', req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.userId !== req.user._id)
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (!['placed', 'confirmed'].includes(order.status))
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });

    const newHistory = [
      ...(order.statusHistory || []),
      { status: 'cancelled', note: 'Cancelled by customer', timestamp: new Date().toISOString() },
    ];

    // Restore stock
    for (const item of order.items) {
      const product = await findById('products', item.productId);
      if (product) {
        await updateById('products', item.productId, { stock: product.stock + item.quantity });
      }
    }

    const updated = await updateById('orders', req.params.id, { status: 'cancelled', statusHistory: newHistory });
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
