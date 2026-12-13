# AI Session Log - ChatGPT

**Tool:** ChatGPT

---

## User Prompt 1

okay so this is the project that I am going to be woking on and in the iages , I have outlined the solution, so first study the pdfs and get the whole gist about the problem statement, the requirements, the tech specifications and the deliverables, then we will talk about the solution I have thought of andshred with you through the images from 1 to 5

---

## User Prompt 2

okay cool , also about the admins and sub admins, I thought of it from the perspective of a developer who is making a product for real life usage, we dont need to create those thing the users will do it themseleves accrding to their own need, what we need is admin access(company name or who everis head) then they can add coadmins or subadmins to that company and other users can connect or follow that id. SO the admin role is sorted and aligns with the assessment and so does the normal users who uses the site to book tickects for the event, I alos like how you pointed out things that waas not in my notebook but are must requiremnets of the assessment, now I want you to put all this into an md file which i'll give antigravity for the implementation, in this md file tell it to go through all the attached documents, and check all teh requiremnets and stuff that I told you too, then go through the images 1-5 of my proposed solution, after that you explain the solution to it in detail and of how it should be a site that works on a desktop and phone brower to and the assessment it priortiy and the stuff that I missed but you pointed out to me and how my solution alligns with the assessment, also tell it to make it so that we can make the front end in an wfficient manner, so that cakend has all the required endpoint and can be attached to fornt end efficiently, 1st we do bakened then front end but the meet points of both should be clear and as per requirement, also I'll get creative with ui after the requirements are met so tell it to make it so that nothing breaks when we do that.

---

## ChatGPT Output (`Chatgptgiven_antigravity_implementation_brief.md`)

# Antigravity Implementation Brief

## Incubyte TDD Kata: Event Ticket Booking System

> **Primary instruction:** Treat the official Incubyte assessment as the
> source of truth and the highest priority. Build a complete, reliable,
> assessment-compliant Event Ticket Booking System first. The
> organization-specific workflow described below is the product
> direction and should be incorporated without weakening, omitting, or
> delaying mandatory assessment requirements.

------------------------------------------------------------------------

## 1. Your task and the material you must inspect first

Before designing or changing code, inspect and understand **all provided
source material**:

### Official PDF documents

1.  **Event Ticket Booking System Incubyte Assessment.pdf** --- the
    authoritative problem statement, technical requirements, business
    rules, TDD expectations, AI usage policy, deliverables, and
    submission instructions.
2.  **Incubyte pre-placement talk FAQ.pdf** --- additional context about
    how submissions are evaluated and what the company values.
3.  **Software Craftsperson Apprentice Job Description.pdf** --- role
    expectations and the engineering practices relevant to this
    assessment.

### Proposed-solution notebook images

Inspect all five images in their supplied order: - Image 1 - Image 2 -
Image 3 - Image 4 - Image 5

These images contain the product concept and workflow I sketched. Read
the handwriting and diagrams rather than relying only on this brief. If
an image or document is unavailable in your working environment, say so
clearly; do not pretend to have inspected it.

### Required first step

Create a concise requirements checklist from the assessment PDF.
Separate: - Mandatory assessment requirements - Additional product
requirements from my notebook concept - Optional enhancements

Identify any conflicts or ambiguities before implementation. The
assessment takes precedence wherever there is a conflict.

Do not start coding immediately. First report your understanding of the
requirements, proposed architecture, API/frontend integration contract,
and implementation sequence. Then proceed in small, reviewable
increments.

------------------------------------------------------------------------

## 2. Product vision and the intended solution

I want to build an **organization-oriented Event Ticket Booking
System**. It should work well for a company, college, institution, or
another organization that wants to publish and manage its events for its
members. Some events may also be open to the general public.

The product has two main user experiences:

1.  **Organization/admin experience:** An organization is created and
    managed by its designated head or initial administrator. That
    administrator can add co-admins or sub-admins and manage the
    organization's events. The organization decides its own
    administrative structure and how much delegation it needs.
2.  **Normal user/attendee experience:** A user registers, logs in,
    connects to or follows an organization using its
    organization/company ID, discovers eligible events, books tickets,
    and manages their bookings.

The initial product concept is not to hard-code a fixed corporate
hierarchy such as CEO → department head → team lead → employee. The
application should provide a secure, flexible permission system. The
organization and its administrators decide who receives delegated
administrative access and what scope that access has.

### Important clarification about roles

The assessment requires **Admin** and **normal User** access. This is
the baseline and must be implemented.

My real-world product interpretation is: - An initial organization
administrator (for example, the company head or whoever is authorized to
establish the organization) receives admin access. - That administrator
can add co-admins/sub-admins to the organization. - Other people can
register as normal users and connect to or follow the organization using
its unique ID. - The organization can decide how to divide
responsibilities. Do not force every organization to create departments
or teams. - A department/team hierarchy may be supported as a later
extension, but it is not required for the first assessment-compliant
version.

Do **not** allow anyone to gain admin privileges merely by choosing
"Admin" on a public registration form. Initial admin provisioning and
subsequent invitations/role assignments must be controlled and
authorized. Enforce permissions on the backend, not just by hiding
frontend controls.

For the first version, a simple role model is sufficient: - `USER`:
ordinary attendee. - `ADMIN`: organization administrator with the
required admin powers. - A delegated admin/co-admin can be represented
through an organization membership/role assignment and, if necessary, a
scoped permission model. Avoid inventing a large set of fixed job-title
roles.

A user may belong to or follow an organization without automatically
becoming an administrator. Define the distinction between following an
organization and being an approved member if the chosen product flow
needs both.

------------------------------------------------------------------------

## 3. Core assessment requirements --- non-negotiable

The official assessment requires a full-stack application with a RESTful
backend, a persistent database, authentication, event management,
booking management, a React SPA, automated tests, TDD evidence,
documentation, and transparent AI usage.

### 3.1 Technology constraints

The assessment allows one of these backend choices: - Node.js/TypeScript
with Express or NestJS - Python with Django or FastAPI - Ruby with Rails

The database may be PostgreSQL, MongoDB, SQLite, etc. **An in-memory
database is not sufficient.**

The frontend must use: - React - HTML5 - CSS3 - Tailwind CSS

Choose a coherent stack and explain the choice before implementation. A
reasonable proposed stack is **Node.js + TypeScript + Express +
PostgreSQL + React + Tailwind CSS**, but this is a recommendation, not
an assessment mandate. Do not add complexity without a clear reason.

### 3.2 Authentication endpoints

The assessment specifies: - `POST /api/auth/register` -
`POST /api/auth/login`

Implement token-based authentication (for example, JWT) and protect the
relevant endpoints. Passwords must be stored securely using an
appropriate password-hashing algorithm; never store plaintext passwords.

### 3.3 Event endpoints

The assessment specifies: - `POST /api/events` --- create an event
(Admin only) - `GET /api/events` --- list upcoming events -
`GET /api/events/search` --- search events - `PUT /api/events/:id` ---
update an event (Admin only) - `DELETE /api/events/:id` --- delete an
event (Admin only)

Search must support: - Event name - Venue - Category - Date range -
Price range

Every event must have: - Unique ID - Unique event code - Name - Venue -
Category (examples include concert, conference, sports, theatre) - Date
and time - Ticket price - Number of seats available

The notebook concept also includes event banners, descriptions, event
duration, audience selection, booking windows, and hosted-for/organizer
details. These can be added as product fields, but they must not replace
any mandatory assessment field.

### 3.4 Booking endpoints

The assessment specifies: - `POST /api/events/:id/book` --- book
tickets; request body includes a ticket count, for example
`{ "tickets": 2 }` - `POST /api/events/:id/add-seats` --- add seats to
an event (Admin only) - `GET /api/bookings/me` --- retrieve the
logged-in user's bookings - `POST /api/bookings/:id/cancel` --- cancel a
booking, only by its owner

### 3.5 Mandatory business rules

Implement and test all of these:

1.  **Unique event code:** No two events may share an event code.
    Creating or updating an event with a duplicate code must fail with a
    clear error.
2.  **Ticket count:** Ticket count must be a whole number of at least 1.
3.  **Availability:** A booking cannot exceed available seats. An
    invalid booking must not change seat availability.
4.  **Past events:** An event whose date and time have already passed
    cannot be booked.
5.  **Booking record:** Every successful booking stores the user, event,
    ticket count, total price, booking date/time, and status
    (`confirmed` or `cancelled`).
6.  **Price snapshot:** Total price is the ticket price at booking time
    multiplied by the ticket count. A later event-price change must not
    rewrite the historical booking amount.
7.  **Cancellation ownership:** Only the user who made a booking may
    cancel it.
8.  **Cancellation deadline:** A booking may only be cancelled before
    the event starts.
9.  **Seat restoration:** A successful cancellation restores the booked
    ticket count to the event's available seats.
10. **No repeated cancellation:** A booking cannot be cancelled twice.

Also ensure that the frontend disables the Book action when an event is
sold out or has already started. The backend must independently enforce
these restrictions; frontend disabling is not a security or correctness
mechanism.

### 3.6 Important engineering edge cases

Treat these as first-class requirements in design and tests:

-   Concurrent booking attempts when only one or a few seats remain must
    never oversell the event.
-   Booking creation and seat decrement must be atomic.
-   Cancellation status update and seat restoration must be atomic.
-   A failed or invalid operation must leave the database in a
    consistent state.
-   Validate input types, ranges, dates, and ownership.
-   Return consistent HTTP status codes and structured error responses.
-   Protect admin operations at the API/service layer.
-   Avoid trusting user IDs, roles, prices, or permissions supplied by
    the client.

Use database transactions and suitable row locking or atomic conditional
updates for inventory correctness. Explain the chosen approach. Do not
rely on a frontend check or a non-atomic "read seats, then update seats"
sequence.

------------------------------------------------------------------------

## 4. How my proposed organization-specific solution aligns with the assessment

The organization layer is an extension around the core booking system,
not a replacement for it.

  -----------------------------------------------------------------------
  My proposed idea        How it fits             Priority
  ----------------------- ----------------------- -----------------------
  User registration and   Directly satisfies      Mandatory
  login                   authentication          
                          requirements            

  Organization/company ID Adds a way for users to Product extension
                          find/connect with an    
                          organization            

  Organization            Maps to the             Mandatory baseline +
  administrator           assessment's Admin role organization context

  Co-admins/sub-admins    Delegated               Extension
                          administration within   
                          an organization         

  Users follow/connect to Supports organization   Extension
  an organization         event discovery         

  Department-specific     Adds audience targeting Extension
  events                                          

  Company-wide events     Supports                Extension
                          organization-wide       
                          visibility              

  Public events           Allows events to be     Extension
                          open to everyone        

  Event creation and      Directly satisfies      Mandatory
  management              event admin endpoints   

  Event name, banner,     Adds useful event       Core name required;
  description, duration   presentation fields     others optional

  Capacity/seats          Directly supports       Mandatory
                          ticket inventory        

  Paid/free events        Can be represented      Price mandatory
                          through ticket price;   
                          zero price means free   

  Booking opening/closing Adds booking-window     Optional extension
  period                  controls                

  Booking and             Booking is mandatory;   Booking mandatory
  notifications           notification feature is 
                          an extension            

  Event search/filtering  Directly satisfies      Mandatory
                          search requirements     

  Booking history and     Directly satisfies      Mandatory
  cancellation            booking requirements    
  -----------------------------------------------------------------------

### Keep the assessment core independent

The system must still work as a normal event ticket booking application
even if organization-specific features are not enabled or not completed.

Avoid making organization membership a prerequisite for every user or
every event. The architecture should support: - A normal user account -
Events created by an authorized admin - Public/open events -
Organization-linked events - Bookings that obey the same core inventory
and cancellation rules

The booking engine should not become tightly coupled to departments,
teams, or organization hierarchy. Audience eligibility can be handled by
a separate policy/service layer.

------------------------------------------------------------------------

## 5. Intended user journeys

### 5.1 Normal user / attendee journey

1.  User opens the website in a desktop or mobile browser.
2.  User registers or logs in.
3.  User can connect to/follow an organization using its unique
    organization/company ID.
4.  User views upcoming events that are public or visible/eligible to
    them.
5.  User searches and filters events by name, venue, category, date
    range, and price range.
6.  User opens an event details page and sees its description, venue,
    schedule, price, and availability.
7.  User selects a ticket quantity and books.
8.  User can view the booking in **My Bookings**.
9.  If cancellation is permitted, the user can cancel the booking.
10. The UI reflects the updated booking status and available inventory.

The exact meaning of "follow" versus "join" should be made clear in the
UI and data model. Do not silently treat a follower as an approved
employee/member if access restrictions are implemented.

### 5.2 Organization administrator journey

1.  An authorized person creates an organization and becomes its initial
    administrator through a controlled setup/provisioning flow.
2.  The system generates a unique organization/company ID.
3.  The admin can view and manage organization information.
4.  The admin can invite or assign co-admins/sub-admins.
5.  The admin can decide whether to use departments or other internal
    groupings. These should not be mandatory.
6.  The admin creates an event and supplies all required assessment
    fields:
    -   Event code
    -   Name
    -   Venue
    -   Category
    -   Date and time
    -   Ticket price
    -   Available seats
7.  The admin can also provide optional product fields:
    -   Banner image
    -   Description
    -   Event duration/end time
    -   Audience (public, organization-wide, or a selected group)
    -   Booking opening/closing times
8.  The admin publishes the event.
9.  The admin can update/delete events and add seats, subject to the
    assessment rules and sensible safeguards.
10. The admin can inspect event bookings/attendance information if
    implemented, while respecting user privacy.

### 5.3 Example scenarios from my notes

Design the product so these scenarios can be represented:

-   A student society organizes a fest.
-   A college organizes a talk in an auditorium with 500 seats.
-   A college cultural festival is open to everyone.
-   A company organizes an internal event for its employees.
-   A company organizes an event that is also open to the general
    public.

These are illustrative use cases, not additional mandatory assessment
requirements.

------------------------------------------------------------------------

## 6. Frontend and backend must be designed together, even though backend is built first

My intended implementation sequence is:

**Backend first, frontend second.**

However, do not build the backend in isolation and invent the frontend
integration later. Define the API contract before or alongside backend
implementation so the frontend can attach cleanly without redesigning
the backend.

### 6.1 Define the integration contract early

Before implementing each feature, document: - Endpoint and HTTP method -
Authentication requirement - Required role/permission - Path
parameters - Query parameters - Request body schema - Response schema -
Validation rules - Error response format - Relevant database effects

Use a consistent response and error convention across endpoints.
Maintain an OpenAPI/Swagger specification if practical. The API contract
must be accurate and updated as implementation changes.

### 6.2 Suggested API contract checklist

At minimum, document these routes:

  Method   Endpoint                      Purpose
  -------- ----------------------------- -------------------------
  POST     `/api/auth/register`          Register
  POST     `/api/auth/login`             Login
  GET      `/api/events`                 List upcoming events
  GET      `/api/events/search`          Search/filter events
  POST     `/api/events`                 Create event (Admin)
  PUT      `/api/events/:id`             Update event (Admin)
  DELETE   `/api/events/:id`             Delete event (Admin)
  POST     `/api/events/:id/book`        Book tickets
  POST     `/api/events/:id/add-seats`   Add seats (Admin)
  GET      `/api/bookings/me`            Current user's bookings
  POST     `/api/bookings/:id/cancel`    Cancel own booking

Organization endpoints should be designed separately as an extension. Do
not let them displace or rename the required assessment endpoints.

Potential extension endpoints, only when needed, could include: -
Organization creation and retrieval - Organization lookup by public ID -
Follow/join organization - Organization member listing - Admin
invitation/assignment - Department creation and management

Choose exact routes and request/response schemas deliberately. Do not
create speculative endpoints that have no implemented use case.

### 6.3 Frontend integration expectations

The React frontend should consume the backend through a centralized
API/client layer rather than scattering raw `fetch` calls throughout
components.

Keep these concerns separate: - API client and endpoint functions -
Authentication/token handling - Application state - Page-level
components - Reusable UI components - Forms and validation - Loading,
empty, success, and error states

The frontend must not duplicate business logic as its source of truth.
It can provide early validation and helpful feedback, but the backend
owns all authoritative validation and business rules.

### 6.4 Keep the UI replaceable

I will work on the creative UI/visual design after the mandatory
functionality is working. Therefore:

-   Do not tightly couple business logic to visual components.
-   Use reusable components and clear page/component boundaries.
-   Keep API calls outside presentation components where practical.
-   Use consistent design tokens/theme variables for colors, spacing,
    typography, radii, and other styling choices.
-   Avoid hardcoding business rules in UI components.
-   Keep form schemas and API payload mapping clear.
-   Make responsive behavior part of the initial structure, not a
    last-minute patch.
-   Ensure a future visual redesign does not require rewriting API
    integration, authentication, booking logic, or data models.

A later UI redesign should mostly involve replacing or restyling
presentation components, not changing the underlying application
behavior.

------------------------------------------------------------------------

## 7. Responsive web application requirements

The product must be a website that works properly in: - Desktop
browsers - Tablet browsers - Mobile phone browsers

The initial deliverable is a responsive web application / React SPA,
**not a native mobile application**. Do not spend assessment time
building separate Android or iOS apps.

Design mobile-first or use a deliberate responsive layout. At minimum: -
Navigation must adapt to narrow screens. - Event cards and event details
must fit mobile widths. - Search and filters must remain usable on
mobile. - Booking forms and buttons must be touch-friendly. - Admin
forms and tables must remain usable on phones, using responsive layouts
or appropriate horizontal scrolling where necessary. - No accidental
horizontal overflow. - Loading, empty, error, and success states must
work at all screen sizes.

Do not over-invest in visual polish at this stage. Prioritize clarity,
accessibility, responsive structure, and functional completeness. The UI
can be visually enhanced later without breaking the application.

------------------------------------------------------------------------

## 8. Suggested backend architecture

Use a maintainable, testable separation of responsibilities. For a
TypeScript/Express implementation, a possible structure is:

``` text
backend/
  src/
    config/
    routes/
    controllers/
    services/
    repositories/
    middleware/
    validators/
    types/
    utils/
    app.ts
    server.ts
  tests/
    unit/
    integration/
  ...
```

Responsibilities: - **Routes:** Map HTTP methods and paths to
handlers. - **Controllers:** Translate HTTP requests/responses; avoid
embedding business rules here. - **Services:** Implement business rules
and coordinate transactions. - **Repositories/data access:** Encapsulate
database queries. - **Middleware:** Authentication, authorization,
validation/error handling as appropriate. - **Validators:** Validate
incoming request schemas. - **Tests:** Unit and integration tests,
organized clearly.

This is a suggested structure, not a requirement to create empty layers
or over-engineer. Keep abstractions only when they improve clarity,
testability, or maintainability.

### Suggested data model

Start with the entities required by the assessment: - `users` -
`events` - `bookings`

Add organization-specific entities only for the organization
extension: - `organizations` - `organization_memberships` (or
equivalent) - `departments` only if department-level functionality is
actually implemented - Invitation/role-assignment data if needed for
secure delegated administration

Important data considerations: - A user can make many bookings. - An
event can have many bookings. - A booking belongs to one user and one
event. - Booking records preserve the price/total at booking time. -
Event code has a unique database constraint. - Organization membership
should not imply admin access. - Organization role assignments must be
scoped and authorized. - Use appropriate foreign keys, indexes,
uniqueness constraints, and transaction boundaries.

Do not add a teams table, complex organization chart, multiple ticket
tiers, payments, or notification infrastructure unless the core
assessment is complete and there is sufficient time.

------------------------------------------------------------------------

## 9. TDD is central --- not a final testing phase

The assessment explicitly expects a visible **Red → Green → Refactor**
workflow, especially in backend logic.

Follow this loop for each behavior: 1. Write a focused test that
expresses the expected behavior. 2. Run it and verify that it fails for
the expected reason (RED). 3. Implement the minimum code needed to pass
(GREEN). 4. Refactor while keeping tests green (REFACTOR). 5. Commit the
meaningful change with a descriptive message.

Do not implement all features first and write tests afterwards. Do not
create tests that merely mirror implementation without asserting
meaningful behavior.

### Initial test coverage areas

**Authentication** - Successful registration - Duplicate email
rejection - Invalid registration data - Successful login - Incorrect
credentials - Protected endpoint rejects missing/invalid token

**Authorization** - Normal user cannot create/update/delete events -
Admin can perform permitted event operations - A delegated admin cannot
exceed their assigned organization/scope - One organization cannot
administer another organization's resources

**Events** - Create valid event - Reject duplicate event code - Reject
invalid required fields - Update event - Reject update to an
already-used event code - Delete event - List upcoming events - Search
by every required filter

**Bookings** - Successful booking decreases available seats - Reject
zero, negative, decimal, or otherwise invalid ticket counts - Reject
booking beyond available seats - Reject booking for a past/started
event - Reject booking for a sold-out event - Persist correct total
price and booking timestamp - Preserve historical price after event
price changes - Handle concurrent bookings without overselling

**Cancellation** - Owner can cancel an eligible booking - Another user
cannot cancel it - Cannot cancel after event start - Cannot cancel
twice - Successful cancellation restores exactly the booked number of
seats - Failed cancellation does not change inventory or booking state

**Seat management** - Admin can add valid seats - Normal user cannot add
seats - Invalid seat additions are rejected

Also include integration tests that exercise the API and database
together. Aim for meaningful coverage, not an arbitrary coverage
percentage.

------------------------------------------------------------------------

## 10. Git workflow and AI transparency

The assessment requires a fresh repository. Its first commit must be
dated after the assessment was received. Do not reuse or adapt an
earlier Incubyte assessment repository.

Use small, frequent, descriptive commits that show the development
process. For every commit where AI assistance was used, include the
required AI co-author trailer, preceded by two blank lines, using the
correct tool identity/email format required by the assessment. Do not
invent a co-author identity; configure it accurately for the AI tool
being used.

The README must contain a section titled **My AI Usage**, documenting: -
Which AI tools were used - How each tool was used - How AI affected the
workflow - How generated suggestions were reviewed, tested, changed, or
rejected

The assessment also requires the **complete AI chat history** for every
AI session used on the assessment, placed in a `prompts/` directory at
the repository root. Preserve each tool's original export format where
possible. Do not summarize, edit, or convert the history. If a tool
cannot export its history, include a complete copy and identify the
tool. Redact credentials, personal information, and local paths where
appropriate.

Do not claim that this brief or a summary is a substitute for the
required complete chat history.

------------------------------------------------------------------------

## 11. README, test report, and final deliverables

The final repository must include: - Public Git repository link or a
valid Git bundle - Comprehensive `README.md` - Clear project
explanation - Backend setup/run instructions - Frontend setup/run
instructions - Screenshots of the final application - Mandatory
`My AI Usage` section - Test report showing actual test-suite results -
`prompts/` folder containing complete AI chat histories

A deployed application is optional but recommended if time permits.
CI/CD is also a useful enhancement according to the FAQ, but it must not
displace core requirements.

Do not fabricate test results, screenshots, deployment status, or
coverage. Generate the test report from actual executed tests.

------------------------------------------------------------------------

## 12. Recommended implementation order

Build backend first, while maintaining a clear frontend integration
contract throughout.

### Step 0 --- Understand and plan

-   Inspect every PDF and all five notebook images.
-   Extract and checklist the requirements.
-   Identify ambiguities and risks.
-   Propose the stack and architecture.
-   Define the initial database model.
-   Define endpoint contracts and error conventions.
-   Set up the fresh repository and development scripts.

### Step 1 --- Backend foundation

-   Project setup
-   Environment configuration
-   Database connection and migrations
-   Health-check endpoint if useful
-   Test framework and test database strategy
-   Error handling and validation conventions
-   OpenAPI/endpoint documentation

### Step 2 --- Authentication and authorization

-   Registration
-   Login
-   Password hashing
-   JWT authentication
-   Admin/user authorization
-   Tests first for each behavior

### Step 3 --- Event management

-   Event model and migrations
-   Create/list/update/delete
-   Unique event code
-   Upcoming-event filtering
-   Search/filter endpoint
-   Tests first

### Step 4 --- Booking engine

-   Booking model
-   Atomic inventory updates
-   Ticket-count validation
-   Past-event restriction
-   Price snapshot
-   Booking history
-   Cancellation and seat restoration
-   Concurrent booking tests
-   Tests first for each behavior

### Step 5 --- Assessment-compliant backend review

-   Verify every required endpoint.
-   Verify every business rule.
-   Verify authorization and error cases.
-   Run all unit and integration tests.
-   Ensure API documentation matches actual behavior.
-   Confirm the frontend can consume every required endpoint.

### Step 6 --- Organization extension

Only after the core assessment backend is complete: - Organization
creation - Unique organization/company ID - Follow/join or membership
flow - Controlled initial admin provisioning - Co-admin/sub-admin
assignment - Scoped permissions - Organization-wide/public event
audiences - Department support only if justified

### Step 7 --- Frontend implementation

Build the React + Tailwind SPA against the documented API: -
Register/login - Upcoming events - Search/filter - Event details and
booking - My Bookings and cancellation - Admin event management - Add
seats - Organization connection and admin features if completed

### Step 8 --- Responsive behavior and UI refinement

-   Verify desktop, tablet, and mobile browser layouts.
-   Improve accessibility and interaction states.
-   Keep presentation components replaceable.
-   Apply visual design enhancements without changing backend contracts.

### Step 9 --- Final quality and submission

-   Run backend and frontend tests.
-   Verify setup instructions from a clean environment.
-   Capture real screenshots.
-   Generate the actual test report.
-   Complete README and AI usage documentation.
-   Preserve complete AI histories in `prompts/`.
-   Review Git commit history.
-   Deploy if time permits.
-   Verify GitHub repository or Git bundle.

------------------------------------------------------------------------

## 13. Scope control: what not to build prematurely

Do not let optional product ideas consume time before the mandatory
assessment is complete.

Defer these unless the core system is working: - Deep CEO → department →
team → employee hierarchy - Complex organizational charts - Multiple
ticket tiers (VIP, Premium, General) - Payment gateway integration -
Email/SMS/push notification infrastructure - QR ticket scanning and
check-in - Native Android/iOS apps - Analytics dashboards beyond what is
necessary - Advanced recommendation features

A free event can be represented by a zero ticket price. The assessment
does not require payment processing. Do not introduce payment complexity
merely because an event may be paid.

A booking-window feature can be added after the mandatory date/time and
inventory rules are correct.

------------------------------------------------------------------------

## 14. Quality bar and decision-making principles

Throughout the project:

1.  **Assessment first:** Every mandatory requirement must be traceable
    to an implementation and test.
2.  **Understand before coding:** Ask clarifying questions when a
    requirement is genuinely ambiguous. Do not silently invent behavior.
3.  **TDD:** Tests precede implementation; preserve evidence in commits.
4.  **Correctness over feature count:** A smaller, correct, well-tested
    system is preferable to a broad but fragile one.
5.  **Security:** Enforce authentication, authorization, ownership, and
    input validation on the backend.
6.  **Data integrity:** Use database constraints and transactions where
    appropriate.
7.  **Clean architecture:** Separate HTTP concerns, business rules,
    persistence, and presentation.
8.  **API-first integration contract:** Backend and frontend must agree
    on stable routes, schemas, status codes, and errors.
9.  **Responsive from the beginning:** Support desktop and mobile
    browsers.
10. **Replaceable UI:** Future visual redesign must not require
    rewriting business logic or API integration.
11. **Pragmatism:** Avoid overengineering and unnecessary dependencies.
12. **AI transparency:** Preserve complete AI histories and accurately
    document AI-assisted work.
13. **No fabricated completion:** Report what is implemented, tested,
    and verified honestly.

------------------------------------------------------------------------

## 15. What I expect from you before implementation begins

After inspecting the PDFs and images, provide:

1.  A requirements matrix showing every mandatory assessment item and
    where it will be implemented/tested.
2.  A separate list of product extensions derived from my notebook
    concept.
3.  A proposed technology stack with reasons.
4.  A proposed database schema and relationship explanation.
5.  A proposed backend folder structure.
6.  An API contract for every mandatory endpoint, including
    request/response examples and error behavior.
7.  An explanation of how booking concurrency and cancellation
    consistency will be guaranteed.
8.  A TDD plan showing the first tests and the Red-Green-Refactor
    sequence.
9.  A clear backend-first/frontend-second integration plan.
10. A list of unresolved decisions or assumptions that need my approval.

Do not start with a large code dump. Work incrementally, explain
important decisions, and keep the implementation aligned with the
assessment.

**Final priority:** Deliver a complete, robust, test-driven Event Ticket
Booking System that satisfies Incubyte's assessment. The
organization-specific experience is the product direction layered onto
that foundation. The application must be usable from both desktop and
mobile browsers, and its frontend should be easy to redesign later
without breaking the backend or core functionality.
