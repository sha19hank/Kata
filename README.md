# Karyakram ~ Event Ticket Booking System

A full-stack, test-driven **Event Ticket Booking System** built for the Incubyte Software Craftsperson TDD Kata, extended with an **organization-oriented event workflow** (custom organization codes, member moderation, delegated co-admins, live booking windows, optional banner uploads, and user profiles).

> **Live Demo:** https://karyakram-web.onrender.com  
> *Note on Cold Startup:* Deployed on Render's free tier. If the backend has been idle for 15+ minutes, the very first API action (such as **Sign In**) may take ~30-50 seconds while the server wakes up and restores the seeded demo data (`user@karyakram.dev` / `User@123` and `admin@karyakram.dev` / `Admin@123`); subsequent requests are fast.

---

## Table of Contents

1. [Project Overview & Architecture](#project-overview--architecture)
2. [Tech Stack](#tech-stack)
3. [Concurrency & Data Consistency](#concurrency--data-consistency)
4. [Local Setup & Run Instructions](#local-setup--run-instructions)
5. [Application Screenshots](#application-screenshots)
6. [API Contract & Test Report](#api-contract--test-report)
7. [My AI Usage](#my-ai-usage)

---

## Project Overview & Architecture

The application follows a layered architecture separating HTTP routing, request validation, business rules, database transactions, and presentation:

- **Core Assessment Features (100% Compliant):**
  - JWT-based authentication (`POST /api/auth/register`, `POST /api/auth/login`) with `bcryptjs` password hashing and backend role enforcement (`USER` vs `ADMIN`).
  - Protected Event Management (`GET /api/events`, `GET /api/events/search`, `GET /api/events/:id`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) supporting search by name, venue, category (including custom categories), date range, and price range.
  - Atomic Booking & Cancellation Engine (`POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`) enforcing unique event codes, integer ticket counts ≥ 1, past-event restrictions, historical price snapshots, ownership checks, and seat restoration.
  - Responsive React + TypeScript + Tailwind CSS SPA with a centralized API client layer (`frontend/src/api/`).
- **Product & Organization Extensions (`Karyakram`):**
  - **Landing Home Page (`/`):** Interactive **Holo Mosaic** canvas hero (`Slate + Indigo + Emerald`), single-row stakeholder workflow tabs (*Attendees*, *Clubs & Societies*, *Orgs & Admins*), 4-pillar engineering cards, organizer tier showcase, and an **About & Contact Us** (`#contact`) section.
  - **User Profile (`/profile`):** Uploadable profile avatar (`POST /api/uploads/avatar`), editable bio/phone/affiliation/department, activity stats, connected orgs, recent bookings, and password change (`PUT /api/users/me/password`).
  - **Organizations (`/organizations`, `/organizations/:orgCode`):** Mandatory custom `orgCode` on creation (automatically unlocking **Admin Console** for the org creator), follow by code with optional department, organization detail view (admins, member counts, org events), delegated `CO_ADMIN` assignment, and member moderation (Add / Block / Unblock / Remove).
  - **Event Organizers & Booking Windows:** Optional event banner uploads (`POST /api/uploads/banner`), custom event categories, optional `bookingOpenAt`/`bookingCloseAt` windows enforced atomically on the backend, live seat sync in Admin Console, and clickable attendee/revenue inspection (`GET /api/events/:id/bookings`).

### Folder Structure

```text
├── .github/workflows/ci.yml   # GitHub Actions CI (backend + frontend build & tests)
├── backend/
│   ├── prisma/                # Prisma schema, migrations, and seed script
│   ├── src/
│   │   ├── config/            # Environment and Prisma WAL SQLite initialization
│   │   ├── controllers/       # Thin Express handlers
│   │   ├── middleware/        # JWT auth, role checks, Zod validation, error handler
│   │   ├── repositories/      # Data access & atomic SQLite/Prisma transactions
│   │   ├── routes/            # Express route bindings (auth, users, uploads, events, bookings, orgs)
│   │   ├── services/          # Business rules & authorization policies
│   │   └── validators/        # Zod request/query schemas
│   └── tests/                 # Unit & Supertest integration tests (44 tests)
├── docs/
│   ├── api-contract.md        # REST API specification & error envelope
│   ├── test-report.md         # Executed test & coverage report
│   └── screenshots/           # Application screenshots
├── frontend/
│   └── src/
│       ├── api/               # Centralized typed API client & multipart uploads
│       ├── components/        # Navbar, HoloMosaic, EventCard, EventFilters, Admin modals
│       ├── context/           # AuthContext (profile, stats, org-admin access)
│       ├── pages/             # Landing, Auth, Events, EventDetail, MyBookings, Orgs, OrgDetail, Profile, Admin
│       └── tests/             # Vitest + React Testing Library specs (8 tests)
└── prompts/                   # Complete AI session transcripts
```

---

## Tech Stack

- **Backend:** Node.js 22, TypeScript, Express, Zod, `bcryptjs`, `jsonwebtoken`, `multer`
- **Database & ORM:** Prisma ORM + File-backed SQLite (WAL mode + `busy_timeout = 5000`; easily switchable to PostgreSQL via `DATABASE_URL`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, HTML5 Canvas (`HoloMosaic`)
- **Testing:** Vitest, Supertest, React Testing Library, `@vitest/coverage-v8`

---

## Concurrency & Data Consistency

- **Atomic Seat Decrement (`POST /api/events/:id/book`):** Inside `prisma.$transaction`, the repository executes a conditional `UPDATE` (`updateMany` checking `seatsAvailable >= tickets`, `dateTime > now`, and `bookingOpenAt`/`bookingCloseAt` bounds) *before* any read. In SQLite WAL mode this acquires the write lock immediately without read-to-write upgrade deadlocks, guaranteeing concurrent requests for the last remaining seats never oversell.
- **Atomic Cancellation (`POST /api/bookings/:id/cancel`):** Inside `prisma.$transaction`, `updateMany` flips `status` from `confirmed` to `cancelled` only if owned by the requester and `event.dateTime > now`. Only if `count === 1` are seats restored to `events.seatsAvailable`, preventing concurrent double-cancellations from inflating capacity.
- **Price Snapshot:** Bookings persist both `unitPrice` and `totalPrice` at booking time so later event price updates never alter historical booking amounts.

---

## Local Setup & Run Instructions

### Prerequisites
- Node.js 20+ (tested on Node v22.19.0) and npm

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

The backend API runs on `http://localhost:4000` (health check: `GET /api/health`).

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The React SPA runs on `http://localhost:5173` (proxying `/api` and `/uploads` to `http://localhost:4000`).

### 3. Seeded Demo Accounts

After running `npm run prisma:seed`, you can sign in immediately (or click the quick-fill buttons on the login screen):

| Role | Email | Password |
|---|---|---|
| Admin (Owner of `COLLEGE-TECH`) | `admin@karyakram.dev` | `Admin@123` |
| Attendee (`USER`) | `user@karyakram.dev` | `User@123` |

### 4. Running Tests

```bash
# Backend unit, integration & concurrency tests
cd backend
npm test
npm run test:coverage

# Frontend component tests
cd frontend
npm test
```

---

## Application Screenshots

| Landing Hero (`HoloMosaic` Canvas) | Tailored Role Workflows |
|---|---|
| ![Landing Hero](docs/screenshots/1-landing-hero.png) | ![Tailored Workflows](docs/screenshots/2-landing-workflows.png) |

| About & Contact Section | Login & Registration |
|---|---|
| ![About & Contact](docs/screenshots/3-landing-contact.png) | ![Login & Registration](docs/screenshots/4-auth-login.png) |

| Upcoming Events & Search Filters | My Bookings & Cancellation |
|---|---|
| ![Upcoming Events](docs/screenshots/5-upcoming-events.png) | ![My Bookings](docs/screenshots/6-my-bookings.png) |

| Organizations (`COLLEGE-TECH`) | Admin Event Management Console |
|---|---|
| ![Organizations](docs/screenshots/7-organizations.png) | ![Admin Console](docs/screenshots/8-admin-console.png) |

| User Profile & Security |
|---|
| ![User Profile](docs/screenshots/9-profile.png) |

---

## API Contract & Test Report

- Full API Contract: [docs/api-contract.md](docs/api-contract.md)
- Latest Test & Coverage Report: [docs/test-report.md](docs/test-report.md) (52/52 tests passing: 44 backend + 8 frontend)

---

## My AI Usage

### AI Tools Used
1. **ChatGPT:** Used during initial requirements analysis to translate the official Incubyte assessment PDF and handwritten notebook architecture sketches into the structured implementation brief saved verbatim in [prompts/chatgpt-session.md](prompts/chatgpt-session.md).
2. **Antigravity (Google DeepMind):** Used as an AI pair-programming assistant throughout TDD test authoring, database schema/migrations, Express/Prisma implementation, React + Tailwind + HTML5 Canvas UI engineering, screenshot verification, and documentation, logged verbatim in [prompts/antigravity-session.jsonl](prompts/antigravity-session.jsonl).

### How Each Tool Was Used
- **Planning & Contract Design:** Resolved requirement trade-offs against the official assessment, researched OWASP multi-tenant RBAC standards (choosing Option 2: default `USER` registration with organization creation unlocking scoped Admin Console), and documented `docs/api-contract.md` before coding.
- **TDD Workflow (Red → Green → Refactor):** For every backend slice (Auth, Events, Bookings/Concurrency, Organizations, Profile/Uploads, Member Moderation), failing Vitest + Supertest integration tests were written and executed first (`RED`), followed by minimal layered implementation (`GREEN`) and `Co-authored-by:` commits.
- **Frontend & Visual Craft:** Built the responsive React SPA with a centralized API client, custom `HoloMosaic` canvas background in the hero section, interactive single-row persona workflow tabs, pastel & dark surface layering, ticket-stub booking cards, About & Contact section, and Vitest + React Testing Library specs.

### Reflection & Human Review
- **What AI accelerated:** Rapidly scaffolding clean TypeScript/Express layers, Zod schemas, Tailwind layouts, and thorough concurrency tests (`Promise.all` race tests for overselling and double-cancellation).
- **What I reviewed, caught, and adjusted:**
  - Directed UX refinements from live testing: persistent `/` Home landing page after login, removing global role tags from Profile, mandatory custom `orgCode`, booking open/close windows, optional banner file uploads, custom categories, and org member moderation (add/block/remove).
  - Enforced SQLite WAL mode + write-first `updateMany` inside Prisma transactions to avoid SQLite read-to-write lock upgrade errors under concurrent load.
  - Caught Express v5 `req.params.id` typing, Vite `/uploads` proxy routing for uploaded images, and `jsdom` canvas context mocking in Vitest.
