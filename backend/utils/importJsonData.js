/**
 * importJsonData.js — One-time migration of the project's original
 * JSON-file data (backed up in /backend/data-export/*.json) into
 * PostgreSQL.
 *
 * Run with: npm run import-data
 *
 * Safe to re-run: each collection is fully replaced (replaceAll) with
 * whatever is currently in the corresponding data-export/*.json file,
 * so running it twice just re-imports the same data.
 */

const fs   = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const db = require('./db');

const EXPORT_DIR = path.join(__dirname, '..', 'data-export');
const COLLECTIONS = ['categories', 'products', 'users', 'carts', 'orders'];

(async () => {
  try {
    console.log('🔌 Connecting to PostgreSQL...');
    await db.init();

    for (const collection of COLLECTIONS) {
      const file = path.join(EXPORT_DIR, `${collection}.json`);
      if (!fs.existsSync(file)) {
        console.log(`⏭️  No data-export/${collection}.json found, skipping.`);
        continue;
      }

      const raw = fs.readFileSync(file, 'utf8');
      let records;
      try {
        records = JSON.parse(raw);
      } catch {
        console.log(`⚠️  Could not parse data-export/${collection}.json, skipping.`);
        continue;
      }

      if (!Array.isArray(records) || records.length === 0) {
        console.log(`⏭️  data-export/${collection}.json is empty, nothing to import.`);
        continue;
      }

      await db.replaceAll(collection, records);
      console.log(`✅ Imported ${records.length} record(s) into "${collection}"`);
    }

    console.log('🎉 Data import complete.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Import failed:', err.message);
    process.exit(1);
  }
})();
