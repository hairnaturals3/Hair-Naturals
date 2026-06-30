/**
 * resetData.js — Clears the users, carts, and orders tables in PostgreSQL.
 * Run explicitly with: node utils/resetData.js (or npm run reset-data)
 * NOTE: This is intentionally separate from seed.js so that re-seeding
 * products/categories never accidentally wipes out real customer orders.
 */

const dotenv = require('dotenv');
dotenv.config();

const db = require('./db');

(async () => {
  try {
    await db.init();
    await db.replaceAll('users', []);
    await db.replaceAll('carts', []);
    await db.replaceAll('orders', []);

    console.log('✅ Cleared users, carts, and orders tables in PostgreSQL');
    process.exit(0);
  } catch (err) {
    console.error('❌ Reset failed:', err.message);
    process.exit(1);
  }
})();
