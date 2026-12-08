# HemaCord Back-End API (`server/`)

Node.js + Express.js + Prisma (PostgreSQL) REST API for the HemaCord Blood Donation & Camp Management Platform.

## Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` and `JWT_SECRET` in `.env`.

2. Install dependencies and generate Prisma client:
   ```bash
   npm install
   npm run prisma:generate
   ```

3. Run database migrations and seed demo data:
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

## Implemented Endpoints

- `GET /api/health` — Health check
- `POST /api/auth/register` — Register user (+ donor profile when `role: "donor"`)
- `POST /api/auth/login` — Authenticate and receive JWT + user profile
- `POST /api/donors` — Public donor registration (`DonorForm`)
- `GET /api/donors/me` — Logged-in donor profile, donation history & 90-day eligibility (`donor`)
- `GET /api/donors` — List/search donors (`admin`)
- `GET /api/organizations` — List organizations with camp & unit totals (`admin`)
- `POST /api/organizations` — Create organization (`admin`, `organizer`)
- `POST /api/camp-requests` — Public camp callback request (`CampForm`)
- `GET /api/camp-requests` — List camp requests (`admin`)
- `PATCH /api/camp-requests/:id` — Approve/decline camp request (`admin`)
- `GET /api/camps` — List camps (`?status=Upcoming&city=...&orgId=...&q=...`)
- `POST /api/camps` — Create camp (`admin`)
- `POST /api/appointments` — Book appointment with 90-day eligibility, duplicate & capacity checks (`donor`)
- `GET /api/appointments/me` — List logged-in donor's appointments (`donor`)
- `PATCH /api/appointments/:id/cancel` — Cancel own appointment (`donor`)
- `POST /api/donations` — Record completed/deferred donation (`admin`, `organizer`)
- `POST /api/volunteers` — Submit volunteer application (`VolunteerForm`)
- `POST /api/contact` — Submit contact message (`ContactForm`)
- `GET /api/admin/overview` — Admin dashboard stats, city-wise & blood-group breakdowns (`admin`)
