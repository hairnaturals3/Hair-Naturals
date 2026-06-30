# Deployment Guide — Hair Return Naturals

Three deployable apps in this repo:

| App          | Path             | Host   | Type           |
|--------------|------------------|--------|----------------|
| Backend API  | `backend/`       | Render | Node/Express   |
| Storefront   | `frontend/`      | Vercel | React (CRA)    |
| Admin Panel  | `admin panel/`   | Vercel | React (CRA)    |

Database: Neon PostgreSQL (already wired up via `DATABASE_URL`, no change needed).

---

## 1. Backend → Render

### Option A — Blueprint (automatic)
A `render.yaml` is included at the repo root. In the Render dashboard:
"New" → "Blueprint" → connect this repo → Render reads `render.yaml` and creates the service automatically.

### Option B — Manual setup
"New" → "Web Service" → connect repo, then set:

- **Root Directory:** `backend`
- **Runtime:** Node
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

### Required environment variables (Render dashboard → Environment)
| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | your Neon connection string |
| `JWT_SECRET` | a long random string |
| `JWT_EXPIRE` | `7d` |
| `CORS_ORIGINS` | `https://your-frontend.vercel.app,https://your-admin.vercel.app` |

`PORT` does **not** need to be set manually — Render injects it automatically, and `server.js` already reads `process.env.PORT`.

> **Note on uploaded images:** `backend/routes/upload.js` saves files to local disk (`backend/uploads/`). Render's free/standard disk is **ephemeral** — files are wiped on every redeploy or restart. This is fine for testing, but for production durability, move image storage to a service like Cloudinary or an S3-compatible bucket. Ask if you'd like this wired up.

After deploy, your API will be live at something like:
`https://hairreturn-backend.onrender.com`

Verify with: `https://hairreturn-backend.onrender.com/api/health`

---

## 2. Frontend (storefront) → Vercel

Create a **new Vercel project**, set Root Directory to `frontend`. A `vercel.json` is already included there.

- **Build Command:** `npm run build`
- **Output Directory:** `build`
- **Install Command:** `npm install` (default)

### Environment variable (Vercel dashboard → Settings → Environment Variables)
| Key | Value |
|---|---|
| `REACT_APP_API_URL` | `https://hairreturn-backend.onrender.com/api` |

(CRA bakes `REACT_APP_*` vars into the build at build time, so set this *before* deploying/building.)

---

## 3. Admin Panel → Vercel

Create a **second, separate** Vercel project, Root Directory `admin panel`. Same build settings as above (its own `vercel.json` is included).

| Key | Value |
|---|---|
| `REACT_APP_API_URL` | `https://hairreturn-backend.onrender.com/api` |

---

## Build & Start Commands — what they mean

**Build Command** (`npm install` then `npm run build` for React apps): installs dependencies and compiles the app into static, optimized production files (minified JS/CSS, hashed filenames for caching). This only needs to run once per deploy — it produces the artifacts that get served, it doesn't run continuously.

**Start Command** (`npm start` → `node server.js` for the backend): actually launches the long-running server process that listens for HTTP requests. Unlike a build step, this keeps running for the lifetime of the deployment.

Static frontends (Vercel) don't need a "start command" — Vercel's CDN just serves the build output directly. Only the backend (Render) needs a start command, since it's a persistent server process, not static files.

| App | Build Command | Start Command | Output |
|---|---|---|---|
| Backend | `npm install` | `npm start` | n/a (runs as a process) |
| Frontend | `npm run build` | n/a (static) | `build/` |
| Admin Panel | `npm run build` | n/a (static) | `build/` |

---

## Final project structure

```
hairproject/
├── render.yaml                 # Render blueprint (backend)
├── .gitignore
├── backend/
│   ├── server.js               # listens on process.env.PORT, CORS now env-driven
│   ├── .env.example            # includes new CORS_ORIGINS var
│   ├── package.json            # added "engines": { "node": ">=18.x" }
│   ├── routes/  utils/  middleware/  uploads/
├── frontend/
│   ├── vercel.json             # NEW
│   ├── .env.example            # NEW — REACT_APP_API_URL
│   ├── package.json
│   └── src/
└── admin panel/
    ├── vercel.json             # NEW
    ├── .env.example            # NEW — REACT_APP_API_URL
    ├── package.json
    └── src/
```

## Pre-flight checklist
- [x] `frontend` builds cleanly (`npm run build` verified, no errors)
- [x] `admin panel` builds cleanly (`npm run build` verified, no errors)
- [x] All backend route/middleware/util modules load without syntax or require errors
- [x] Server binds to `process.env.PORT`
- [x] CORS now driven by `CORS_ORIGINS` env var instead of hardcoded localhost
- [x] `render.yaml` added for one-click backend blueprint deploy
- [x] `vercel.json` added to both frontend apps
- [ ] You still need to: set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` in Render, and `REACT_APP_API_URL` in both Vercel projects, then redeploy
