# Hamama (حمامة) Deployment Guide

This repository contains:
- **`frontend/`** — React + Vite + TypeScript + Tailwind CSS (deploy to **Vercel**)
- **`backend/`** — Node.js + Express + TypeScript + Turso SQLite (deploy to **snapdeploy.dev**)

---

## 1. Local Development

### Backend
```bash
cd backend
npm install
npm run dev
```
- Uses local SQLite file (`hamama.db`) automatically if `TURSO_DATABASE_URL` is empty.
- Auto-creates schema and seeds:
  - Default Admin login: `admin@hamama.eg` / `Hamama@2026` (override via `.env`!)
  - Store settings (`WhatsApp` / `Phone` / `InstaPay`: `01273598590`)
  - 6 categories & 12 starter products

### Frontend
```bash
cd frontend
npm install
npm run dev
```
- Open `http://localhost:5173` (storefront)
- Open `http://localhost:5173/admin` (admin dashboard)

---

## 2. Database Setup (Turso)
1. Create a free database on [turso.tech](https://turso.tech).
2. Copy your:
   - `TURSO_DATABASE_URL` (e.g. `libsql://hamama-yourorg.turso.io`)
   - `TURSO_AUTH_TOKEN`
3. Tables & initial seed run automatically the first time the backend starts!

---

## 3. Backend Deployment (snapdeploy.dev)
1. Push this repo to **GitHub**.
2. Create a new Node.js / Docker service on **snapdeploy.dev** pointing to the **`backend`** root directory.
   - Build command: `npm run build`
   - Start command: `npm start`
   - Health check path: `/api/health`
3. Set Environment Variables (see `backend/.env.example`):
   - `PORT=3000`
   - `NODE_ENV=production`
   - `TURSO_DATABASE_URL=...`
   - `TURSO_AUTH_TOKEN=...`
   - `JWT_SECRET=<generate-a-long-random-string>`
   - `ADMIN_EMAIL=admin@hamama.eg`
   - `ADMIN_PASSWORD=<strong-password>`
   - `ALLOWED_ORIGINS=https://your-vercel-app.vercel.app`
   - *(Optional, recommended for unlimited product pictures)*: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

---

## 4. Frontend Deployment (Vercel)
1. Import the same **GitHub** repo into **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL=https://your-backend-url.snapdeploy.dev` *(no trailing slash)*
4. Deploy! `frontend/vercel.json` already handles SPA routing (`/shop`, `/admin`, `/product/...`, etc.).

---

## 5. Importing Your Full Product Sheet (UTF-8 CSV)
Your original `اسعار البيع (Sheet1).csv` was saved in ASCII (lossy `?` characters instead of Arabic).
To import all 91 products with real Arabic names:
1. Open the original Excel file.
2. Click **Save As → CSV UTF-8 (Comma delimited) (.csv)**.
3. Either:
   - Upload it in one click from **`/admin/import`**, **OR**
   - Run via CLI:
     ```bash
     cd backend
     npm run import-csv -- "../path-to-utf8.csv"
     ```
