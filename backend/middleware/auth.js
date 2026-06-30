const jwt  = require('jsonwebtoken');
const { findById } = require('../utils/db');

/**
 * Protect middleware — verifies JWT and attaches user to req.user
 */
exports.protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Special-case the hardcoded admin token (id: 'admin', role: 'admin')
    // which does not correspond to a real record in the users collection.
    if (decoded.id === 'admin' && decoded.role === 'admin') {
      req.user = { _id: 'admin', name: 'Admin', email: 'admin@gmail.com', role: 'admin' };
      return next();
    }

    const user = await findById('users', decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });

    // Attach user without password
    const { password: _, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * adminOnly middleware — must be used after protect
 */
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ success: false, message: 'Admin access only' });
};
