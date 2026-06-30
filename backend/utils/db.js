/**
 * db.js — PostgreSQL (Neon) Storage Engine
 *
 * Replaces the old JSON-file storage engine. Keeps the exact same
 * function names/signatures used throughout the route files
 * (find, findOne, findById, insert, updateById, deleteById,
 * deleteMany, replaceAll, readAll) so route code stays familiar —
 * the only change required in routes is that every call must now
 * be `await`-ed, since Postgres access is asynchronous.
 *
 * Each "collection" (users, products, categories, carts, orders)
 * is stored as its own Postgres table with the shape:
 *
 *   id          TEXT PRIMARY KEY   -- same value as record._id
 *   data        JSONB NOT NULL     -- the full record (including _id,
 *                                     createdAt, updatedAt)
 *   created_at  TIMESTAMPTZ
 *   updated_at  TIMESTAMPTZ
 *
 * This keeps the flexible, nested JSON shapes the app already relies on
 * (order.items[], order.statusHistory[], product.reviews[], cart.items[],
 * user.address{}, etc.) while giving us real PostgreSQL: connection
 * pooling, transactions, indexing, and durability via Neon.
 */

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set. Add it to your .env file (see .env.example).');
}

// ─── Connection pool (Neon requires SSL) ───────────────────────────────────
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  // Catches errors on idle clients so a single bad connection
  // doesn't crash the whole process.
  console.error('⚠️  Unexpected PostgreSQL pool error:', err.message);
});

const COLLECTIONS = ['users', 'products', 'categories', 'carts', 'orders'];

/**
 * Create all collection tables if they don't already exist.
 * Safe to call on every server start (idempotent).
 */
const init = async () => {
  const client = await pool.connect();
  try {
    for (const collection of COLLECTIONS) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS ${collection} (
          id          TEXT PRIMARY KEY,
          data        JSONB NOT NULL,
          created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      // GIN index so queries/filters on JSONB fields stay fast as data grows
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_${collection}_data ON ${collection} USING GIN (data);
      `);
    }
    console.log('✅ PostgreSQL tables verified/created:', COLLECTIONS.join(', '));
  } finally {
    client.release();
  }
};

/** Quick connectivity check, used by the /api/health endpoint */
const ping = async () => {
  const result = await pool.query('SELECT NOW() as now');
  return result.rows[0].now;
};

const assertCollection = (collection) => {
  if (!COLLECTIONS.includes(collection)) {
    throw new Error(`Unknown collection "${collection}"`);
  }
};

/**
 * Read every record from a collection (table). Callers already
 * .sort() the results where order matters, matching the previous
 * JSON-file engine's behaviour.
 */
const readAll = async (collection) => {
  assertCollection(collection);
  const result = await pool.query(`SELECT data FROM ${collection}`);
  return result.rows.map(r => r.data);
};

/**
 * Find all records matching an optional filter function.
 * (Filtering happens in JS, same as the old engine, since filterFn
 * is an arbitrary JavaScript predicate passed in from route code.)
 */
const find = async (collection, filterFn = null) => {
  const data = await readAll(collection);
  return filterFn ? data.filter(filterFn) : data;
};

/** Find one record matching a filter function */
const findOne = async (collection, filterFn) => {
  const data = await readAll(collection);
  return data.find(filterFn) || null;
};

/** Find a record by its _id field */
const findById = async (collection, id) => {
  assertCollection(collection);
  if (!id) return null;
  const result = await pool.query(`SELECT data FROM ${collection} WHERE id = $1`, [String(id)]);
  return result.rows[0]?.data || null;
};

/** Insert a new record; merges with provided data, stamps timestamps */
const insert = async (collection, record) => {
  assertCollection(collection);
  const now = new Date().toISOString();
  const newRecord = { ...record, createdAt: now, updatedAt: now };
  if (!newRecord._id) {
    throw new Error(`Cannot insert into "${collection}": record is missing an _id`);
  }
  await pool.query(
    `INSERT INTO ${collection} (id, data, created_at, updated_at) VALUES ($1, $2, now(), now())`,
    [String(newRecord._id), newRecord]
  );
  return newRecord;
};

/** Update a record by _id; returns the updated record or null */
const updateById = async (collection, id, updates) => {
  assertCollection(collection);
  const existing = await findById(collection, id);
  if (!existing) return null;

  const merged = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  await pool.query(
    `UPDATE ${collection} SET data = $1, updated_at = now() WHERE id = $2`,
    [merged, String(id)]
  );
  return merged;
};

/** Delete a record by _id; returns true if deleted */
const deleteById = async (collection, id) => {
  assertCollection(collection);
  const result = await pool.query(`DELETE FROM ${collection} WHERE id = $1`, [String(id)]);
  return result.rowCount > 0;
};

/** Delete all records matching a filter function; returns count deleted */
const deleteMany = async (collection, filterFn) => {
  const data = await readAll(collection);
  const toDelete = filterFn ? data.filter(filterFn) : data;
  if (toDelete.length === 0) return 0;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const record of toDelete) {
      await client.query(`DELETE FROM ${collection} WHERE id = $1`, [String(record._id)]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  return toDelete.length;
};

/** Replace the entire collection's contents (used for seeding/import) */
const replaceAll = async (collection, records) => {
  assertCollection(collection);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`DELETE FROM ${collection}`);
    for (const record of records) {
      if (!record._id) throw new Error(`Record in "${collection}" is missing an _id`);
      await client.query(
        `INSERT INTO ${collection} (id, data, created_at, updated_at) VALUES ($1, $2, now(), now())`,
        [String(record._id), record]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  init,
  ping,
  find,
  findOne,
  findById,
  insert,
  updateById,
  deleteById,
  deleteMany,
  replaceAll,
  readAll,
};
