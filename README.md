# HemaCord — Blood Donation & Camp Management Platform

Full-stack web application built with **React + Vite** (frontend) and **Node.js + Express + Prisma + MySQL (Aiven)** (backend).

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

## Run Locally After Cloning or Downloading ZIP

> **Prerequisites:** [Node.js](https://nodejs.org/) (v18+) and a PostgreSQL database (local PostgreSQL or a free [Neon](https://neon.tech) database).

### 1. Get the Code
```bash
git clone https://github.com/PRIYAM9595/HemaCord-Blood-Donation-Camp-Management-System.git
cd HemaCord-Blood-Donation-Camp-Management-System
```
*(Or click **Code → Download ZIP** on GitHub, unzip it, and open the folder in VS Code.)*

### 2. Start the Backend (`server/`)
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
   The backend runs on `http://localhost:5000` (health check: `GET /api/health`).
   To inspect or edit database tables visually, run `npx prisma studio` inside `server/`.

### 3. Start the Frontend (root folder)
Open a second terminal in the project root folder:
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

## Production Deployment (Vercel + Aiven MySQL)

- **Database:** MySQL hosted on **Aiven** (`server/prisma/mysql-ca.pem` + `npx prisma db push && npm run prisma:seed`, or `server/database/01_HemaCord_Create_MySQL_Tables.sql`).
- **Vercel Environment Variables:** `DATABASE_URL` (with `?sslcert=mysql-ca.pem&sslaccept=strict&connection_limit=1`), `JWT_SECRET`, and `VITE_API_URL` (empty string so frontend calls `/api/*` on the same domain).
- **Build Command:** `npm run vercel-build` (`prisma generate --schema=server/prisma/schema.prisma && vite build`).

---

## Demo Logins (Seeded in PostgreSQL)

| Role | Email | Password | Route |
| :--- | :--- | :--- | :--- |
| Donor | `donor@hemacord.org` | `donor123` | `/donor` |
| Camp Organizer | `organizer@hemacord.org` | `camp123` | `/organizer` |
| Admin | `admin@hemacord.org` | `admin123` | `/admin` |
