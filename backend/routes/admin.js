/**
 * admin.js – Secure admin-only routes
 * Mount at: /api/admin
 *
 * Endpoints:
 *   POST /api/admin/login          – admin login
 *   GET  /api/admin/orders         – all orders
 *   GET  /api/admin/orders/:id     – single order detail
 *   PUT  /api/admin/orders/:id/status – update order status
 *   GET  /api/admin/stats          – dashboard stats
 */

const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const { find, findById, findOne, updateById } = require('../utils/db');
const { protect, adminOnly } = require('../middleware/auth');

// ─── Admin credentials (hardcoded as requested) ───────────────────────────
const ADMIN_EMAIL    = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin123';           // compared via bcrypt below
const ADMIN_HASH     = bcrypt.hashSync(ADMIN_PASSWORD, 10);

// ─── POST /api/admin/login ─────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    if (email.toLowerCase().trim() !== ADMIN_EMAIL)
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const match = await bcrypt.compare(password, ADMIN_HASH);
    if (!match)
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const token = jwt.sign(
      { id: 'admin', role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      success: true,
      token,
      user: { id: 'admin', name: 'Admin', email: ADMIN_EMAIL, role: 'admin' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Admin JWT verify middleware (for admin-specific token) ────────────────
const adminAuth = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ success: false, message: 'No token provided' });

  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);

    // Accept tokens where role is 'admin' (our special admin token)
    // OR tokens where the user in DB has role 'admin'
    if (decoded.role === 'admin') {
      req.admin = decoded;
      return next();
    }

    // Fall back: check DB user role
    const user = await findById('users', decoded.id);
    if (!user || user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Admin access only' });

    req.admin = { id: user._id, role: 'admin' };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// ─── GET /api/admin/orders ─────────────────────────────────────────────────
router.get('/orders', adminAuth, async (req, res) => {
  try {
    const orders = (await find('orders')).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Enrich with user info
    const enriched = await Promise.all(orders.map(async order => {
      const user = (await findOne('users', u => u._id === order.userId)) || {};
      return {
        ...order,
        userEmail: user.email || '—',
        userPhone: user.phone || order.shippingAddress?.phone || '—',
      };
    }));

    res.json({ success: true, count: enriched.length, orders: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/admin/orders/:id ─────────────────────────────────────────────
router.get('/orders/:id', adminAuth, async (req, res) => {
  try {
    const order = await findById('orders', req.params.id);
    if (!order)
      return res.status(404).json({ success: false, message: 'Order not found' });

    const user = (await findOne('users', u => u._id === order.userId)) || {};
    res.json({
      success: true,
      order: {
        ...order,
        userEmail: user.email || '—',
        userPhone: user.phone || order.shippingAddress?.phone || '—',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/admin/orders/:id/status ──────────────────────────────────────
router.put('/orders/:id/status', adminAuth, async (req, res) => {
  try {
    const { status, note } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Completed', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status))
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });

    const order = await findById('orders', req.params.id);
    if (!order)
      return res.status(404).json({ success: false, message: 'Order not found' });

    const newHistory = [
      ...(order.statusHistory || []),
      { status, note: note || `Status updated to ${status} by admin`, timestamp: new Date().toISOString() },
    ];

    const updates = { status, statusHistory: newHistory };
    if (status === 'delivered' || status === 'Completed') updates.deliveredAt = new Date().toISOString();

    const updated = await updateById('orders', req.params.id, updates);
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/admin/stats ──────────────────────────────────────────────────
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const orders   = await find('orders');
    const users    = await find('users');
    const products = await find('products');

    const totalRevenue = orders
      .filter(o => !['cancelled'].includes(o.status))
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    const statusCounts = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    // Orders in last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentOrders = orders.filter(o => new Date(o.createdAt) > sevenDaysAgo).length;

    res.json({
      success: true,
      stats: {
        totalOrders:   orders.length,
        totalUsers:    users.length,
        totalProducts: products.length,
        totalRevenue,
        recentOrders,
        statusCounts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
