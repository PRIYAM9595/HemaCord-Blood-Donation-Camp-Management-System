# HemaCord — Blood Donation & Camp Management Platform

Full-stack web application built with **React + Vite** (frontend) and **Node.js + Express + Prisma + PostgreSQL** (backend).

- **Live Production App:** https://hema-cord-blood-donation-camp-manag.vercel.app/
- **Backend API & DB Handoff:** [`server/README.md`](./server/README.md) · [`server/DATABASE_HANDOFF.md`](./server/DATABASE_HANDOFF.md)

---

## Project Structure

```text
├── api/          # Vercel serverless entry (routes /api/* to Express app)
├── src/          # React 18 + Vite frontend (pages, forms, donor/organizer/admin portals)
├── server/       # Node.js + Express REST API + Prisma PostgreSQL schema & seed
├── vercel.json   # Vercel rewrites for /api/* and React Router SPA fallback
└── render.yaml   # Optional Render Blueprint for standalone backend deploy
```

---

## Local Development Setup

### 1. Start the Backend (`server/`)
1. Copy `server/.env.example` to `server/.env` and set your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.
   *(If your database password contains special characters like `@`, URL-encode them, e.g. `@` → `%40`.)*
2. Install dependencies, push the schema, seed demo data, and start the API:
   ```bash
   cd server
   npm install
   npx prisma db push
   npm run prisma:seed
   npm run dev
   ```
   The API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Start the Frontend (root folder)
1. Create a `.env` file in the root folder:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start Vite:
   ```bash
   npm install
   npm run dev      # development server on http://localhost:5173
   npm run build    # production build in dist/
   ```

---

## Production Deployment (Vercel + Neon)

- **Database:** PostgreSQL hosted on **Neon** (`npx prisma db push && npm run prisma:seed`).
- **Vercel Environment Variables:** `DATABASE_URL` and `JWT_SECRET` (frontend automatically calls `/api/*` on the same domain).
- **Build Command:** `npm run vercel-build` (`prisma generate --schema=server/prisma/schema.prisma && vite build`).

---

## Demo Logins (Seeded in PostgreSQL)

| Role | Email | Password | Route |
| :--- | :--- | :--- | :--- |
| Donor | `donor@hemacord.org` | `donor123` | `/donor` |
| Camp Organizer | `organizer@hemacord.org` | `camp123` | `/organizer` |
| Admin | `admin@hemacord.org` | `admin123` | `/admin` |
