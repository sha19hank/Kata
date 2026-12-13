# Test Suite Report — Karyakram Event Ticket Booking System

Executed on **2026-12-13** against the final codebase.

## Summary

| Suite | Runner | Test Files | Tests Passed | Status |
|---|---|---:|---:|---|
| Backend (Unit + Integration + Concurrency) | Vitest 3.2.7 + Supertest + SQLite | 8 | 44 / 44 | **PASS** |
| Frontend (Component & Page Tests) | Vitest 3.2.7 + React Testing Library | 5 | 8 / 8 | **PASS** |
| **Total** | | **13** | **52 / 52** | **PASS** |

---

## 1. Backend Test & Coverage Output (`cd backend && npm run test:coverage`)

```text
> karyakram-backend@1.0.0 test:coverage
> vitest run --coverage

 RUN  v3.2.7 C:/Users/KIIT0001/Downloads/Kata/backend
      Coverage enabled with v8

 ✓ tests/integration/bookings.test.ts (11 tests) 4472ms
 ✓ tests/integration/profile.test.ts (4 tests) 4713ms
 ✓ tests/integration/events.test.ts (11 tests) 5489ms
 ✓ tests/integration/auth.test.ts (7 tests) 6094ms
 ✓ tests/integration/organizations.test.ts (2 tests) 3357ms
 ✓ tests/integration/health.test.ts (2 tests) 42ms
 ✓ tests/unit/auth.middleware.test.ts (4 tests) 51ms
 ✓ tests/unit/validators.test.ts (3 tests) 5ms

 Test Files  8 passed (8)
      Tests  44 passed (44)
   Start at  19:18:13
   Duration  32.59s
```

### Coverage Summary (v8)

```text
File               | % Stmts | % Branch | % Funcs | % Lines
-------------------|---------|----------|---------|--------
All files          |   81.85 |    76.24 |   88.19 |   81.85
 src/app.ts        |     100 |      100 |     100 |     100
 src/config        |   94.87 |    53.84 |   83.33 |   94.87
 src/controllers   |   82.49 |    81.48 |   85.18 |   82.49
 src/middleware    |    78.3 |    81.48 |     100 |    78.3
 src/repositories  |   92.85 |    86.76 |   88.88 |   92.85
 src/routes        |   95.62 |       80 |     100 |   95.62
 src/services      |   82.04 |    68.75 |    90.9 |   82.04
 src/utils         |     100 |      100 |     100 |     100
 src/validators    |     100 |      100 |      80 |     100
```

### Verified Critical Behaviors
- **Auth & Security:** Bcrypt password hashing, duplicate email rejection (`409`), privilege escalation prevention (`role` forced to `USER` on public register), JWT verification (`401`), and role authorization (`403`).
- **User Profile & Uploads:** `GET/PUT /api/users/me` with activity stats, password change verification (`401` on wrong current password), and `multer` PNG/JPG/WEBP uploads (`/api/uploads/banner`, `/api/uploads/avatar`) rejecting non-image files (`400`).
- **Events & Search:** Admin/Org-scoped CRUD, unique `eventCode` enforcement (`409` on create and update), upcoming-only listing (`dateTime > now`), search by `name`, `venue`, `category` (including custom categories), `startDate`/`endDate`, `minPrice`/`maxPrice`, seat additions, and `GET /api/events/:id/bookings` attendee/revenue inspection.
- **Bookings & Concurrency:** Atomic seat decrement inside SQLite/Prisma transactions (`Promise.all` 6 concurrent requests for 3 remaining seats yields exactly 3 successes and 3 `409` conflicts, 0 oversell), whole-number ticket validation, past-event rejection, `bookingOpenAt`/`bookingCloseAt` live window enforcement (`BOOKING_NOT_OPEN_YET` / `BOOKING_CLOSED`), price snapshot invariance after event price edits, owner-only cancellation, deadline check, atomic double-cancellation prevention, and exact seat restoration.
- **Organization Extension:** Mandatory custom `orgCode` creation, user follow flow (`FOLLOWER`), owner-only `CO_ADMIN` delegation, scoped cross-org authorization (`403`), `ORG_ONLY` event visibility/booking gating, `GET /api/organizations/:orgCode/details`, and Add / Block / Unblock / Remove member moderation.

---

## 2. Frontend Test Output (`cd frontend && npm test`)

```text
> karyakram-frontend@1.0.0 test
> vitest run

 RUN  v3.2.7 C:/Users/KIIT0001/Downloads/Kata/frontend

 ✓ src/tests/EventFilters.test.tsx (1 test) 315ms
 ✓ src/tests/MyBookingsPage.test.tsx (1 test) 245ms
 ✓ src/tests/EventCard.test.tsx (4 tests) 371ms
 ✓ src/tests/AuthPage.test.tsx (1 test) 318ms
 ✓ src/tests/LandingPage.test.tsx (1 test) 378ms

 Test Files  5 passed (5)
      Tests  8 passed (8)
   Start at  19:18:32
   Duration  6.52s
```
