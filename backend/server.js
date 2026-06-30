const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const dotenv  = require('dotenv');

dotenv.config();

const db = require('./utils/db');

const app = express();

// ── Middleware ──
// CORS_ORIGINS env var: comma-separated list of allowed origins in production
// e.g. "https://hairreturn.vercel.app,https://hairreturn-admin.vercel.app"
const defaultOrigins = ['http://localhost:3000', 'http://localhost:3001'];
const envOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);
const allowedOrigins = [...defaultOrigins, ...envOrigins];

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (curl, server-to-server, health checks)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true
}));
// Raised from the default 100kb so product photo galleries (sent as base64
// data URIs and stored directly in the Postgres JSONB row for guaranteed
// persistence across restarts/redeploys) can be saved without 413 errors.
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ── Static uploads (product/category images) ──
const path = require('path');
const fs   = require('fs');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOAD_DIR));

// ── Routes ──
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/cart',       require('./routes/cart'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/admin',      require('./routes/admin'));
app.use('/api/upload',     require('./routes/upload'));

// ── Health check (verifies live PostgreSQL connectivity) ──
app.get('/api/health', async (req, res) => {
  try {
    const now = await db.ping();
    res.json({ success: true, storage: 'PostgreSQL (Neon)', dbTime: now, message: '🌿 Hair Return Naturals API running' });
  } catch (err) {
    res.status(503).json({ success: false, storage: 'PostgreSQL (Neon)', message: 'Database unreachable', error: err.message });
  }
});

// ── 404 handler ──
app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Route not found' })
);

// ── Global error handler ──
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    console.log('🔌 Connecting to PostgreSQL...');
    await db.init();
    app.listen(PORT, () => {
      console.log(`🌿 Hair Return Naturals API running on port ${PORT}`);
      console.log('📂 Storage: PostgreSQL (Neon)');
    });
  } catch (err) {
    console.error('❌ Failed to start server — could not connect to PostgreSQL:', err.message);
    console.error('   Check that DATABASE_URL in your .env file is correct and reachable.');
    process.exit(1);
  }
})();
