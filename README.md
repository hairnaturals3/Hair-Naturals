# 🌿 Hair Return Naturals — Full Stack E-Commerce Platform

A production-ready botanical hair care e-commerce platform with a customer storefront, an admin dashboard, and an Express API backed by **PostgreSQL (Neon)**.

## 🔄 What changed in this update

-1. **Password visibility toggle on login** — both the customer storefront login (`frontend/src/pages/Login.js`) and the admin dashboard login (`admin panel/src/pages/Login.js`) now have an eye icon inside the password field. Click it to reveal/hide the password (hidden by default). Built with inline SVG icons — no new dependency required — and styled to match each app's existing design, including mobile.
-2. **Database migrated from JSON files to PostgreSQL (Neon)** — `backend/utils/db.js` was rewritten from a JSON-file engine to a PostgreSQL engine using the `pg` driver with connection pooling. Every collection (`users`, `products`, `categories`, `carts`, `orders`) is now its own Postgres table. All routes were updated to `await` the now-asynchronous database calls. See "Database Setup" below.
0. **Multi-page restructure + mobile bottom nav** — the storefront was previously one long scrolling `Home` page with anchor links (`/#products`, `/#about`, etc). It's now split into real routes: `/` (landing/hero), `/shop` (product catalog with category filters, supports `?category=`), `/botanicals` (ingredients), `/about` (our story), plus the existing `/orders`, `/profile`, `/cart`, `/checkout`, `/product/:id`. The desktop top navbar uses `NavLink` with an active-page highlight. On mobile (≤900px) the top nav links are hidden entirely and replaced by a new sticky bottom navigation bar (`🏠 Home · 🛍️ Shop · 📦 Orders · 👤 Profile`) with emoji + label and active-tab highlighting; page content gets bottom padding so it's never hidden behind it. Route changes scroll back to the top automatically.
1. **Root cause of "orders not appearing" found & fixed** — `backend/utils/seed.js` used to wipe `users.json`, `carts.json`, and `orders.json` back to empty arrays every time it ran. Since `npm run seed` is easy to re-run during development, any previously placed orders were silently deleted. Seeding now only touches the `products` and `categories` tables. If you ever do want a clean slate for users/carts/orders, run `npm run reset-data` explicitly (`backend/utils/resetData.js`) — it's now a separate, deliberate action.
2. **Checkout data collection** — `Checkout.js` already collected full name, phone, address lines, city, state, and pincode; the backend (`POST /api/orders`) now also **validates that these required fields are present** before creating the order, so incomplete addresses can no longer slip through.
3. **Admin order details** — the admin Orders list and Order Detail page already surfaced customer name, phone, full address, pincode, items, and status; order line items now also show the **product image** instead of only an emoji.
4. **Icon system replaced with image uploads** — a new `POST /api/upload` endpoint (admin-only, multer-based, 5MB limit, jpg/png/webp/gif) stores files in `backend/uploads/`, served statically at `/uploads/...`. The admin Product form now has a real file-upload control with preview instead of a free-text emoji field. A brand-new admin **Categories** page lets you manage category labels and images the same way (`/api/categories` CRUD). Product/category images now render on both the admin panel and the customer storefront (product cards, product detail, cart drawer, cart page, order detail), with the original emoji kept only as an automatic fallback for older records that don't have an image yet.
5. **Data flows end-to-end** — product images now flow into cart line items and then into the order snapshot at checkout time, so an order placed today keeps the image that was on the product at that moment.
6. **Persistent 3-photo product gallery, stored in Postgres itself** — products now support an `images` array (up to 3 photos). Photos are converted to base64 in the admin panel's browser (`admin panel/src/pages/Products.js`) and saved as part of the product's own JSONB row via `PUT/POST /api/products` — the same row that already stores `ingredients`, `benefits`, and `reviews`. There's no separate disk file involved, so the photos can never be lost to a server restart, redeploy, or ephemeral filesystem wipe (which is a real risk with the old disk-based `/uploads` approach on platforms like Render). The backend validates the array server-side (max 3 entries, each a data URI / http(s) URL / `/uploads` path, with a size ceiling) in `backend/routes/products.js`. The product detail page (`frontend/src/pages/ProductDetail.js`) shows a clickable thumbnail strip when more than one photo is present; product cards show the first photo. A new **"Complete Hair Ritual Gift Set"** product (category `accessories`) was added with the three photos you supplied (scalp massager, gift hamper, wooden comb) already embedded — see "Applying this to your live database" below to push it to Neon.

### 📌 Applying this to your live database

This sandbox can't reach your Neon database directly (its network is restricted to package registries only), so the new product/images are bundled into `backend/data-export/products.json` and `backend/utils/seed.js`, ready for you to push once you deploy or run locally with your real `DATABASE_URL`:

```bash
cd backend
npm install
npm run import-data     # loads data-export/*.json (incl. the new gift set + its 3 images) into Postgres
# — or, if you'd rather reset to the fresh starter catalog instead —
npm run seed
```
Either command is safe to re-run; both only touch the `products`/`categories` tables.

## 📁 Project Structure

```
hairproject/
├── backend/           Express API (port 5000)
├── frontend/           Customer storefront — React (port 3000)
├── admin panel/        Admin dashboard — React (port 3001)
└── README.md
```

## ✅ What's included

- **Customer storefront** — full "Forest Luxe" botanical redesign: hero, product catalog with category filters, product detail pages with reviews, cart drawer, multi-step checkout, order tracking, and profile management. Login page has a password show/hide toggle.
- **Admin dashboard** — dashboard stats, full order management (status updates, timeline, full address/pincode), a **Product Manager** with image upload, and a **Category Manager** with image upload. Login page has a password show/hide toggle.
- **Backend** — JWT auth, **PostgreSQL (Neon)** storage with connection pooling, full CRUD for products/categories/cart/orders/users, plus an image upload endpoint serving files statically from `/uploads`.

## 🛠 Setup Instructions

### Prerequisites
- Node.js 18+ and npm installed
- A PostgreSQL database connection string from [Neon](https://neon.tech) (free tier works fine)

### 1. Database Setup

1. Create a project at [neon.tech](https://neon.tech) (or use an existing one) and copy its connection string — it looks like:
   `postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require&channel_binding=require`
2. Open `backend/.env` and set `DATABASE_URL` to that connection string.
3. From the `backend` folder, install dependencies and create the tables:
   ```bash
   cd backend
   npm install
   npm run migrate        # creates the users/products/categories/carts/orders tables
   ```
4. Populate initial product/category data (and, optionally, your old JSON data):
   ```bash
   npm run seed            # inserts the built-in starter product catalog
   npm run import-data     # imports the project's original JSON data from data-export/*.json, if any
   ```
   `npm run import-data` is safe to skip if you don't need the original sample data — `data-export/*.json` is just a backup of what used to be in `backend/data/*.json` before the migration, kept for reference / re-import.

### 2. Backend

```bash
cd backend
npm install     # if you haven't already
npm run dev      # or: npm start
```
Runs on **http://localhost:5000**. Health check: `GET /api/health` (also verifies the database is reachable). The server automatically re-verifies/creates the required tables on every boot, so `npm run migrate` is optional after the first time.
Uploaded images are saved to `backend/uploads/` and served from `http://localhost:5000/uploads/<filename>`.

### 3. Customer Storefront

```bash
cd frontend
npm install

npm start
```
Runs on **http://localhost:3000**.

### 4. Admin Dashboard

```bash
cd "admin panel"
npm install
npm start
```
Runs on **http://localhost:3001**.

**Admin login:** `admin@gmail.com` / `admin123`

## 🐛 Bugs fixed in this update

1. **Admin product management was completely broken.** The admin login issues a special token (`id: 'admin'`) that doesn't correspond to a real database record. The shared `protect` middleware tried to look this user up in the `users` collection and always failed with 401, silently blocking every "Add / Edit / Delete Product" action from the admin panel. Fixed by special-casing the admin token in `backend/middleware/auth.js`.
2. **Missing `/api/admin` route mount.** `server.js` never mounted the admin routes, so `/api/admin/*` endpoints (login, stats, order management) returned 404. Fixed.
3. **CORS only allowed port 3000.** The admin panel runs on port 3001 and was being blocked by CORS. Fixed to allow both origins.
4. **No Products page existed in the admin panel.** Built a full Product Manager UI (grid view, add/edit modal, delete with confirmation, search & category filters).
5. **Admin panel `npm start` used `PORT=3001 react-scripts start`**, which fails on Windows (no Bash env-var syntax support). Fixed using `cross-env`.
6. User-facing order list was calling the **admin-only** `/api/orders` endpoint instead of `/api/orders/my`, which would have returned 403 for any logged-in customer. Fixed.

## 🎨 Design

The storefront uses a custom **"Forest Luxe"** botanical design system — deep forest greens, warm cream, and gold accents — with the Cormorant Garamond + DM Sans type pairing. The admin dashboard uses a clean, data-dense dark-sidebar layout suited for daily operational use.

## 📦 Tech Stack

- **Frontend & Admin:** React 18, React Router 6, Axios, react-toastify
- **Backend:** Express, JWT, bcryptjs, PostgreSQL (Neon) via the `pg` driver with connection pooling

## 🔑 Environment Variables

`backend/.env` (already included — replace `DATABASE_URL` with your own Neon connection string before deploying anywhere public, and rotate the credentials if this string has ever been shared):
```
PORT=5000
JWT_SECRET=hairreturn_super_secret_jwt_key_2024
JWT_EXPIRE=7d
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require&channel_binding=require
```

If you deploy the frontend/admin separately from the backend, set `REACT_APP_API_URL` in each app's environment to point at your backend's `/api` URL.

## 🗄️ Database Notes

- Each former JSON file (`users`, `products`, `categories`, `carts`, `orders`) is now its own PostgreSQL table with columns `id` (text primary key), `data` (JSONB holding the full record), `created_at`, and `updated_at`, plus a GIN index on `data` for fast lookups. This keeps the same nested record shapes the app already relies on (order line items, status history, product reviews, etc.) while running on real PostgreSQL with pooling, transactions, and durability.
- `backend/utils/migrate.js` — creates tables (idempotent; also runs automatically on every server boot).
- `backend/utils/importJsonData.js` — one-time import of the original JSON data backed up in `backend/data-export/*.json`.
- `backend/utils/seed.js` — inserts/replaces the built-in starter products & categories.
- `backend/utils/resetData.js` — clears users, carts, and orders (does **not** touch products/categories).
