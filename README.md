# Karyakram — Event Ticket Booking System

A full-stack, test-driven **Event Ticket Booking System** built for the Incubyte Software Craftsperson TDD Kata, extended with an **organization-oriented event workflow** (organizations with unique codes, follow/department connection, delegated co-admins, and public vs. organization-only events).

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
  - Protected Event Management (`GET /api/events`, `GET /api/events/search`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) supporting search by name, venue, category, date range, and price range.
  - Atomic Booking & Cancellation Engine (`POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`) enforcing unique event codes, integer ticket counts ≥ 1, past-event restrictions, historical price snapshots, ownership checks, and seat restoration.
  - Responsive React + TypeScript + Tailwind CSS SPA with a centralized API client layer (`frontend/src/api/`).
- **Organization Extension (`Karyakram`):**
  - Users can create organizations (`POST /api/organizations`) with unique `orgCode`s, follow organizations by code with an optional department tag (`POST /api/organizations/:orgCode/follow`), and organization owners can delegate scoped `CO_ADMIN` permissions (`POST /api/organizations/:id/co-admins`) without affecting platform-wide public event flows.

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
│   │   ├── routes/            # Express route bindings
│   │   ├── services/          # Business rules & authorization policies
│   │   └── validators/        # Zod request/query schemas
│   └── tests/                 # Unit & Supertest integration tests
├── docs/
│   ├── api-contract.md        # REST API specification & error envelope
│   ├── test-report.md         # Executed test & coverage report
│   └── screenshots/           # Application screenshots
├── frontend/
│   └── src/
│       ├── api/               # Centralized typed API client
│       ├── components/        # Reusable UI, event cards, filters, admin modals
│       ├── context/           # AuthContext
│       ├── pages/             # Auth, Events, EventDetail, MyBookings, Organizations, Admin
│       └── tests/             # Vitest + React Testing Library specs
└── prompts/                   # Complete AI session transcripts
```

---

## Tech Stack

- **Backend:** Node.js 22, TypeScript, Express, Zod, `bcryptjs`, `jsonwebtoken`
- **Database & ORM:** Prisma ORM + File-backed SQLite (WAL mode + `busy_timeout = 5000`; easily switchable to PostgreSQL via `DATABASE_URL`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Testing:** Vitest, Supertest, React Testing Library, `@vitest/coverage-v8`

---

## Concurrency & Data Consistency

- **Atomic Seat Decrement (`POST /api/events/:id/book`):** Inside `prisma.$transaction`, the repository executes a conditional `UPDATE` (`updateMany` where `id = eventId AND seatsAvailable >= tickets AND dateTime > now`) *before* any read. In SQLite WAL mode this acquires the write lock immediately without read-to-write upgrade deadlocks, guaranteeing concurrent requests for the last remaining seats never oversell.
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

The React SPA runs on `http://localhost:5173` (proxying `/api` to `http://localhost:4000`).

### 3. Seeded Demo Accounts

After running `npm run prisma:seed`, you can sign in immediately (or click the quick-fill buttons on the login screen):

| Role | Email | Password |
|---|---|---|
| Admin (Owner of `KIIT-TECH`) | `admin@karyakram.dev` | `Admin@123` |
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

| Login & Registration | Upcoming Events & Filters |
|---|---|
| ![Login Screen](docs/screenshots/1-auth-login.png) | ![Upcoming Events](docs/screenshots/2-upcoming-events.png) |

| My Bookings & Cancellation | Organizations (`KIIT-TECH`) |
|---|---|
| ![My Bookings](docs/screenshots/3-my-bookings.png) | ![Organizations](docs/screenshots/4-organizations.png) |

| Admin Event Management Console |
|---|
| ![Admin Console](docs/screenshots/5-admin-console.png) |

---

## API Contract & Test Report

- Full API Contract: [docs/api-contract.md](docs/api-contract.md)
- Latest Test & Coverage Report: [docs/test-report.md](docs/test-report.md) (44/44 tests passing: 39 backend + 5 frontend)

---

## My AI Usage

### AI Tools Used
1. **ChatGPT:** Used during initial requirements analysis to translate the official Incubyte assessment PDF and handwritten notebook diagrams into a structured implementation brief (`Chatgptgiven_antigravity_implementation_brief.md` locally).
2. **Antigravity (Google DeepMind):** Used as an AI pair-programming assistant throughout implementation, TDD test authoring, database schema design, frontend development, live browser verification, and documentation.

### How Each Tool Was Used
- **Planning & Contract Design:** Reviewed assessment rules vs. handwritten product ideas, resolved conflicts in favor of the assessment (e.g., keeping `seatsAvailable` mandatory rather than unlimited capacity, deferring multi-tier pricing), and drafted `docs/api-contract.md` before coding.
- **TDD Workflow (Red → Green → Refactor):** For every backend slice (Auth, Events, Bookings/Concurrency, Organizations), failing Vitest + Supertest integration tests were written and executed first (`RED`), followed by minimal layered implementation (`GREEN`), TypeScript compilation (`tsc`), and git commits with `Co-authored-by:` trailers.
- **Frontend & Browser Verification:** Generated typed API modules, responsive Tailwind CSS views, and React Testing Library tests, then verified live flows (`Login`, `Events Search`, `Book`, `My Bookings`, `Organizations`, `Admin Console`) in a headless browser.

### Reflection & Human Review
- **What AI accelerated:** Rapidly scaffolding clean TypeScript/Express layers, Zod schemas, Tailwind layouts, and comprehensive concurrency tests (`Promise.all` race tests for booking and double-cancellation).
- **What I reviewed, caught, and adjusted:**
  - Enforced SQLite WAL mode + write-first `updateMany` inside Prisma transactions so concurrent booking/cancellation tests never hit SQLite read-to-write lock upgrade errors.
  - Caught Express v5 `@types/express` typing differences (`req.params.id` typed as `string | string[]`) and Vite `ImportMeta.env` typing during `tsc` checks.
  - Verified that `GET /api/events` and `GET /api/events/search` remain JWT-protected per the assessment PDF, while keeping public registration locked to `USER` role to prevent privilege escalation.
  - Ensured `prisma/test.db*` cleanup in `setupTestDatabase` so test runs remain deterministic and file-backed (never in-memory).
