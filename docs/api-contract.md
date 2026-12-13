# API Integration Contract — Event Ticket Booking System (Karyakram)

Base URL: `http://localhost:4000/api`

## Conventions

### Success Response Envelope
```json
{
  "success": true,
  "data": {}
}
```

### Error Response Envelope
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "details": []
  }
}
```

### Authentication Header
Protected endpoints require:
`Authorization: Bearer <jwt_token>`

### Roles
- `USER`: Attendee (public registration default; cannot self-promote).
- `ADMIN`: Event organizer/administrator (seeded or assigned via authorized admin/org flow).

---

## 1. Health Endpoint

### `GET /api/health`
- **Auth:** Public
- **Response `200`:** `{ "success": true, "data": { "status": "ok", "timestamp": "..." } }`

---

## 2. Authentication Endpoints

### `POST /api/auth/register`
- **Auth:** Public
- **Body:**
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "password": "Password123!"
  }
  ```
- **Validation:** `name` (min 2 chars), valid `email`, `password` (min 6 chars). Client-supplied `role` is ignored/rejected.
- **Response `201`:**
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": "...", "name": "Aarav Sharma", "email": "aarav@example.com", "role": "USER" },
      "token": "<jwt>"
    }
  }
  ```
- **Errors:** `400 VALIDATION_ERROR`, `409 EMAIL_ALREADY_EXISTS`

### `POST /api/auth/login`
- **Auth:** Public
- **Body:** `{ "email": "aarav@example.com", "password": "Password123!" }`
- **Response `200`:** `{ "success": true, "data": { "user": { "id", "name", "email", "role" }, "token": "<jwt>" } }`
- **Errors:** `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`

---

## 3. Event Endpoints (Protected)

### `GET /api/events`
- **Auth:** `USER` or `ADMIN`
- **Behavior:** Returns all upcoming events (`dateTime > now`), ordered by `dateTime ASC`.
- **Response `200`:** `{ "success": true, "data": { "events": [Event] } }`

### `GET /api/events/search`
- **Auth:** `USER` or `ADMIN`
- **Query Params (all optional):**
  - `name` (case-insensitive substring match)
  - `venue` (case-insensitive substring match)
  - `category` (case-insensitive match)
  - `startDate` (ISO 8601 datetime/date)
  - `endDate` (ISO 8601 datetime/date)
  - `minPrice` (number >= 0)
  - `maxPrice` (number >= 0)
  - `includePast` (`"true"` optional; defaults to upcoming only)
- **Response `200`:** `{ "success": true, "data": { "events": [Event] } }`
- **Errors:** `400 VALIDATION_ERROR` (e.g. `minPrice > maxPrice` or `startDate > endDate`)

### `POST /api/events`
- **Auth:** `ADMIN` only
- **Body:**
  ```json
  {
    "eventCode": "TECH-2026-01",
    "name": "Robotics Expo",
    "venue": "Main Auditorium",
    "category": "conference",
    "dateTime": "2026-12-25T10:00:00.000Z",
    "ticketPrice": 250,
    "seatsAvailable": 500,
    "description": "Optional description",
    "bannerUrl": "https://example.com/banner.jpg",
    "endDateTime": "2026-12-25T16:00:00.000Z"
  }
  ```
- **Validation:** `eventCode` non-empty trimmed, `ticketPrice >= 0`, `seatsAvailable` whole integer `>= 0`, `dateTime` valid ISO date.
- **Response `201`:** `{ "success": true, "data": { "event": Event } }`
- **Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `409 DUPLICATE_EVENT_CODE`

### `PUT /api/events/:id`
- **Auth:** `ADMIN` only
- **Body:** Partial update of event fields (`eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `seatsAvailable`, `description`, `bannerUrl`, `endDateTime`).
- **Response `200`:** `{ "success": true, "data": { "event": Event } }`
- **Errors:** `400 VALIDATION_ERROR`, `401`, `403`, `404 EVENT_NOT_FOUND`, `409 DUPLICATE_EVENT_CODE`

### `DELETE /api/events/:id`
- **Auth:** `ADMIN` only
- **Behavior:** Deletes event if no confirmed bookings exist; returns `409 EVENT_HAS_BOOKINGS` if confirmed bookings exist.
- **Response `200`:** `{ "success": true, "data": { "message": "Event deleted" } }`
- **Errors:** `401`, `403`, `404 EVENT_NOT_FOUND`, `409 EVENT_HAS_BOOKINGS`

### `POST /api/events/:id/add-seats`
- **Auth:** `ADMIN` only
- **Body:** `{ "seats": 50 }` (`seats` whole integer `>= 1`)
- **Response `200`:** `{ "success": true, "data": { "event": Event } }`
- **Errors:** `400 VALIDATION_ERROR`, `401`, `403`, `404 EVENT_NOT_FOUND`

---

## 4. Booking Endpoints (Protected)

### `POST /api/events/:id/book`
- **Auth:** `USER` or `ADMIN`
- **Body:** `{ "tickets": 2 }` (`tickets` whole integer `>= 1`)
- **Behavior:** Atomic transaction checking `dateTime > now` and `seatsAvailable >= tickets`, decrementing seats, and recording `totalPrice = round2(ticketPrice * tickets)` with `status: "confirmed"`.
- **Response `201`:**
  ```json
  {
    "success": true,
    "data": {
      "booking": {
        "id": "...",
        "userId": "...",
        "eventId": "...",
        "tickets": 2,
        "unitPrice": 250,
        "totalPrice": 500,
        "status": "confirmed",
        "bookedAt": "...",
        "cancelledAt": null
      }
    }
  }
  ```
- **Errors:** `400 INVALID_TICKET_COUNT` / `400 EVENT_ALREADY_STARTED`, `401`, `404 EVENT_NOT_FOUND`, `409 INSUFFICIENT_SEATS`

### `GET /api/bookings/me`
- **Auth:** `USER` or `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "bookings": [BookingWithEvent] } }`

### `POST /api/bookings/:id/cancel`
- **Auth:** `USER` or `ADMIN` (must be `booking.userId`)
- **Behavior:** Atomic transaction checking ownership, `status === "confirmed"`, and `event.dateTime > now`; sets `status = "cancelled"`, `cancelledAt = now`, and restores `tickets` to `event.seatsAvailable`.
- **Response `200`:** `{ "success": true, "data": { "booking": Booking } }`
- **Errors:** `400 EVENT_ALREADY_STARTED`, `401`, `403 NOT_BOOKING_OWNER`, `404 BOOKING_NOT_FOUND`, `409 ALREADY_CANCELLED`


---

## 5. Organization Extension Endpoints (Protected)

### `POST /api/organizations`
- **Auth:** `USER` or `ADMIN`
- **Body:** `{ "name": "KIIT Robotics Society", "orgCode": "KIIT-ROBO", "description": "..." }` (`orgCode` optional — auto-generated if omitted)
- **Response `201`:** `{ "success": true, "data": { "organization": Organization } }`
- **Errors:** `400 VALIDATION_ERROR`, `409 DUPLICATE_ORG_CODE`

### `GET /api/organizations/me`
- **Auth:** `USER` or `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "memberships": [MembershipWithOrg] } }`

### `GET /api/organizations/:orgCode`
- **Auth:** `USER` or `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "organization": Organization } }`

### `POST /api/organizations/:orgCode/follow`
- **Auth:** `USER` or `ADMIN`
- **Body:** `{ "department": "Robotics" }` (optional)
- **Response `200`:** `{ "success": true, "data": { "membership": OrganizationMembership } }`

### `POST /api/organizations/:id/co-admins`
- **Auth:** `OWNER` of organization or platform `ADMIN`
- **Body:** `{ "email": "coadmin@example.com" }`
- **Response `200`:** `{ "success": true, "data": { "membership": OrganizationMembership } }`
- **Errors:** `403 FORBIDDEN`, `404 ORGANIZATION_NOT_FOUND` / `USER_NOT_FOUND`


---

## 6. User Profile & Image Upload Endpoints (Protected)

### `GET /api/users/me`
- **Auth:** `USER` or `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "profile": UserProfileView, "stats": UserActivityStats } }`

### `PUT /api/users/me`
- **Auth:** `USER` or `ADMIN`
- **Body:** `{ "name"?, "bio"?, "phone"?, "affiliation"?, "department"?, "avatarUrl"? }`
- **Response `200`:** `{ "success": true, "data": { "profile": UserProfileView, "stats": UserActivityStats } }`

### `PUT /api/users/me/password`
- **Auth:** `USER` or `ADMIN`
- **Body:** `{ "currentPassword": "...", "newPassword": "..." }`
- **Response `200`:** `{ "success": true, "data": { "message": "Password updated successfully" } }`
- **Errors:** `401 INVALID_PASSWORD`

### `POST /api/uploads/banner` & `POST /api/uploads/avatar`
- **Auth:** `USER` or `ADMIN`
- **Body:** `multipart/form-data` with field `file` (`.jpg`, `.jpeg`, `.png`, `.webp`, max 5 MB)
- **Response `201`:** `{ "success": true, "data": { "url": "/uploads/banners/..." } }`

---

## 7. Admin Event Insights & Organization Details (Protected)

### `GET /api/events/managed`
- **Auth:** `ADMIN` (all events) or Org `OWNER` / `CO_ADMIN` (their organization events)
- **Response `200`:** `{ "success": true, "data": { "events": EventWithStats[] } }`

### `GET /api/events/:id/bookings`
- **Auth:** `ADMIN` or Org `OWNER` / `CO_ADMIN` of the event's organization
- **Response `200`:** `{ "success": true, "data": { "event": Event, "summary": EventBookingsSummary, "bookings": EventBookingAttendeeRecord[] } }`

### `GET /api/organizations/:orgCode/details`
- **Auth:** Organization member/follower or `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "organization", "myRole", "memberCount", "admins", "members"?, "events" } }`

### `POST /api/organizations/:id/members`
- **Auth:** Organization `OWNER`, `CO_ADMIN`, or platform `ADMIN`
- **Body:** `{ "email": "user@example.com", "department"?: "Design", "memberRole"?: "FOLLOWER" | "CO_ADMIN" }`
- **Response `200`:** `{ "success": true, "data": { "membership": OrganizationMembership } }`

### `POST /api/organizations/:id/members/:userId/block` & `.../unblock`
- **Auth:** Organization `OWNER`, `CO_ADMIN`, or platform `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "membership": OrganizationMembership } }`

### `DELETE /api/organizations/:id/members/:userId`
- **Auth:** Organization `OWNER`, `CO_ADMIN`, or platform `ADMIN`
- **Response `200`:** `{ "success": true, "data": { "message": "Member removed from organization" } }`
