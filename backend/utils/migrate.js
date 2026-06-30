/**
 * migrate.js — Creates the PostgreSQL tables (if not already present).
 * Run with: npm run migrate
 *
 * This is also called automatically by server.js on every boot, so running
 * it manually is optional — but useful for first-time setup or CI.
 */

const dotenv = require('dotenv');
dotenv.config();

const db = require('./db');

(async () => {
  try {
    console.log('🔌 Connecting to PostgreSQL...');
    await db.init();
    console.log('✅ Migration complete. Tables are ready: users, products, categories, carts, orders');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
})();
