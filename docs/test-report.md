# Test Suite Report — Karyakram Event Ticket Booking System

Executed on **2026-12-13** against the final codebase.

## Summary

| Suite | Runner | Test Files | Tests Passed | Status |
|---|---|---:|---:|---|
| Backend (Unit + Integration + Concurrency) | Vitest 3.2.7 + Supertest + SQLite | 7 | 39 / 39 | **PASS** |
| Frontend (Component & Page Tests) | Vitest 3.2.7 + React Testing Library | 3 | 5 / 5 | **PASS** |
| **Total** | | **10** | **44 / 44** | **PASS** |

---

## 1. Backend Test & Coverage Output (`cd backend && npm run test:coverage`)

```text
> karyakram-backend@1.0.0 test:coverage
> vitest run --coverage

 RUN  v3.2.7 C:/Users/KIIT0001/Downloads/Kata/backend
      Coverage enabled with v8

 ✓ tests/integration/bookings.test.ts (10 tests) 4936ms
 ✓ tests/integration/events.test.ts (11 tests) 4734ms
 ✓ tests/integration/auth.test.ts (7 tests) 4416ms
 ✓ tests/integration/organizations.test.ts (2 tests) 4072ms
 ✓ tests/unit/auth.middleware.test.ts (4 tests) 53ms
 ✓ tests/integration/health.test.ts (2 tests) 41ms
 ✓ tests/unit/validators.test.ts (3 tests) 5ms

 Test Files  7 passed (7)
      Tests  39 passed (39)
   Start at  16:33:22
   Duration  26.01s
```

### Coverage Summary (v8)

```text
File               | % Stmts | % Branch | % Funcs | % Lines
-------------------|---------|----------|---------|--------
All files          |   78.68 |    79.86 |   87.12 |   78.68
 src/app.ts        |     100 |      100 |     100 |     100
 src/config        |   94.87 |    53.84 |   83.33 |   94.87
 src/controllers   |   81.11 |    86.48 |   82.35 |   81.11
 src/middleware    |    78.3 |    81.48 |     100 |    78.3
 src/repositories  |   92.88 |    88.67 |   88.46 |   92.88
 src/routes        |     100 |      100 |     100 |     100
 src/services      |   80.65 |    73.68 |   87.09 |   80.65
 src/utils         |     100 |      100 |     100 |     100
 src/validators    |     100 |      100 |     100 |     100
```

### Verified Critical Behaviors
- **Auth & Security:** Bcrypt password hashing, duplicate email rejection (`409`), privilege escalation prevention (`role` forced to `USER` on public register), JWT verification (`401`), and role authorization (`403`).
- **Events & Search:** Admin CRUD, unique `eventCode` enforcement (`409` on create and update), upcoming-only listing (`dateTime > now`), search by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`, and seat additions.
- **Bookings & Concurrency:** Atomic seat decrement inside SQLite/Prisma transactions (`Promise.all` 6 concurrent requests for 3 remaining seats yields exactly 3 successes and 3 `409` conflicts, 0 oversell), whole-number ticket validation, past-event rejection, price snapshot invariance after event price edits, owner-only cancellation, deadline check, atomic double-cancellation prevention (`Promise.all` yields 1 `200` + 1 `409`), and exact seat restoration.
- **Organization Extension:** Organization creation with unique `orgCode`, user follow flow (`FOLLOWER`), owner-only `CO_ADMIN` delegation, scoped cross-org authorization (`403`), and `ORG_ONLY` event visibility/booking gating.

---

## 2. Frontend Test Output (`cd frontend && npm test`)

```text
> karyakram-frontend@1.0.0 test
> vitest run

 RUN  v3.2.7 C:/Users/KIIT0001/Downloads/Kata/frontend

 ✓ src/tests/MyBookingsPage.test.tsx (1 test) 157ms
 ✓ src/tests/EventCard.test.tsx (3 tests) 200ms
 ✓ src/tests/AuthPage.test.tsx (1 test) 182ms

 Test Files  3 passed (3)
      Tests  5 passed (5)
   Start at  16:34:28
   Duration  3.75s
```
