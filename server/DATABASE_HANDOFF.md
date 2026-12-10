# HemaCord Database Handoff Guide

This guide is for the **Database Architect** integrating **MySQL (Aiven)** with the HemaCord Express.js backend (`server/`).

## 1. Mapping to the 9-Entity ER Model

All 9 entities from the Capstone-2 report are defined in [`prisma/schema.prisma`](./prisma/schema.prisma) (plus `contact_messages` for the website's `ContactForm`):

| Report Entity | Prisma Model / Table | Primary Key | Key Foreign Keys & Constraints |
| :--- | :--- | :--- | :--- |
| `USERS` | `User` (`users`) | `user_id` | `email` (UNIQUE), `role` (`donor` \| `organizer` \| `admin`) |
| `DONOR_PROFILES` | `DonorProfile` (`donor_profiles`) | `donor_id` | `user_id` (UNIQUE FK -> `users`), `blood_group` ENUM (`A+`..`O-`) |
| `ORGANIZATIONS` | `Organization` (`organizations`) | `org_id` | `org_type` (`College` \| `Corporate` \| `RWA` \| `Other`) |
| `ORGANIZATION_MEMBERS` | `OrganizationMember` (`organization_members`) | `member_id` | `org_id` (FK), `user_id` (FK), UNIQUE `(org_id, user_id)` |
| `CAMP_REQUESTS` | `CampRequest` (`camp_requests`) | `request_id` | `org_id` (nullable FK -> `organizations`), `status` |
| `CAMPS` | `Camp` (`camps`) | `camp_id` | `org_id` (FK), `request_id` (nullable UNIQUE FK -> `camp_requests`) |
| `APPOINTMENTS` | `Appointment` (`appointments`) | `appt_id` | `donor_id` (FK), `camp_id` (FK), `booking_status` |
| `DONATIONS` | `Donation` (`donations`) | `donation_id` | `appt_id` (nullable UNIQUE FK), `donor_id` (FK), `camp_id` (FK) |
| `VOLUNTEER_APPLICATIONS` | `VolunteerApplication` (`volunteer_applications`) | `application_id` | `user_id` (nullable FK -> `users`), `status` |
| *(Frontend ContactForm)* | `ContactMessage` (`contact_messages`) | `message_id` | — |

## 2. Quick Setup for Database Work

```bash
cd server
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL to your MySQL (Aiven) connection string (place CA cert at server/prisma/mysql-ca.pem)
npx prisma db push
npm run prisma:seed
npx prisma studio
```

- `npx prisma db push` creates all tables, enums, and indexes in MySQL (or run `server/database/01_HemaCord_Create_MySQL_Tables.sql`).
- `npm run prisma:seed` populates the demo donor (`donor@hemacord.org`), organizer (`organizer@hemacord.org`), admin (`admin@hemacord.org`), organizations, camps, and sample donation history.
- `npx prisma studio` opens a visual table browser in your browser.
