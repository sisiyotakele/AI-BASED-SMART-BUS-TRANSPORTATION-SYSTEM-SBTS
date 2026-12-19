# SEREGELA (SBTS) — Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **SEREGELA — Smart Bus Transportation System (SBTS)**, a white-label SaaS urban bus transit platform combining real-time GPS fleet tracking, AI-powered traffic and ETA prediction, driver cockpit operations, dispatch management, and a map-first passenger experience.

### 1.2 Scope
The platform consists of four integrated applications:
1. **Passenger Web Application (`@sbts/passenger-app`)**: Map-first route planning, nearby stop lookup, live bus tracking, proximity alerts, trip history, and digital tickets.
2. **Staff & Driver Portal (`@sbts/staff-app`)**:
   - **Driver Cockpit (`/driver`)**: Shift trips, live GPS broadcasting, route map navigation, stop timeline, key handovers, incident reporting, and maintenance requests.
   - **Operations & Admin Dashboard (`/dashboard`)**: Fleet, terminals, routes/stops, pricing, schedules, shifts, assignments, dispatch generation, live tracking, AI predictions, RBAC, audit logs, and reports.
3. **Backend API & Real-Time Gateway (`@sbts/backend`)**: RESTful API (`/api/v1`), Socket.IO WebSocket server, PostgreSQL/Prisma persistence, and Redis caching/rate-limiting.
4. **AI Prediction Microservice (`apps/ai-service`)**: FastAPI service serving ML models for traffic congestion classification and trip ETA regression.

---

## 2. User Personas & Roles

| Role | Primary Interface | Responsibilities |
| :--- | :--- | :--- |
| **Passenger (Authenticated)** | `passenger-app` | Plan trips, track live buses, view trip history, manage profile, receive proximity & service notifications |
| **Guest Commuter** | `passenger-app` | Browse map, search routes/stops, view live bus ETAs without signing in |
| **Bus Driver** | `staff-app` (`/driver`) | Accept vehicle key handovers, run assigned trips, broadcast GPS, report incidents/maintenance, view trip history |
| **Dispatcher / Operations Manager** | `staff-app` (`/dashboard`) | Manage schedules, shifts, bus-driver & bus-route assignments, generate daily trips, monitor live fleet & incidents |
| **System Administrator** | `staff-app` (`/dashboard`) | Manage users, roles, permissions (RBAC), terminals, pricing, AI models, audit logs, and system settings |

---

## 3. Functional Requirements

### 3.1 Authentication & Access Control (FR-AUTH)
- **FR-AUTH-01:** Users shall register, log in, refresh JWT tokens, and log out securely (`POST /api/v1/auth/*`).
- **FR-AUTH-02:** Failed login attempts shall be tracked (`failedLoginCount`, `lockedUntil`) to prevent brute-force attacks.
- **FR-AUTH-03:** Role-Based Access Control (RBAC) shall enforce granular permissions (`Permission`, `Role`, `RolePermission`, `UserRole`) across all protected backend endpoints.
- **FR-AUTH-04:** Password reset and forced password change (`mustChangePassword`) workflows shall be supported.

### 3.2 Fleet, Terminals & Route Network (FR-NET)
- **FR-NET-01:** Administrators shall manage Terminals, Buses (plate number, capacity, maintenance status), and Drivers.
- **FR-NET-02:** Administrators shall define Routes with origin/destination terminals, versioned directions (`RouteVersion`), ordered stops (`RouteStop`), and fare tiers (`Price` with base, peak, and off-peak pricing).
- **FR-NET-03:** Passengers shall query nearby stops by GPS coordinates (`GET /routes-stops/stops/nearby`) and plan trips by stop name or address (`POST /routes-stops/routes/plan`).

### 3.3 Scheduling, Shifts, Handovers & Dispatch (FR-OPS)
- **FR-OPS-01:** Operations staff shall create Schedules (by day of week and departure time) and Driver Shifts.
- **FR-OPS-02:** Operations staff shall assign buses to drivers (`BusDriverAssignment`) and routes (`BusRouteAssignment`) with schedule conflict checking.
- **FR-OPS-03:** Dispatchers shall auto-generate trips from active schedules and assignments (`POST /dispatch/generate`).
- **FR-OPS-04:** Drivers shall initiate and confirm digital Key Handovers (`KeyHandover`) between shifts with vehicle condition notes.

### 3.4 Trip Lifecycle & Live GPS Tracking (FR-TRK)
- **FR-TRK-01:** Drivers shall transition assigned trips through `SCHEDULED` → `IN_PROGRESS` / `PAUSED` → `COMPLETED` or `CANCELLED`.
- **FR-TRK-02:** Active driver sessions shall stream GPS coordinates (`latitude`, `longitude`, `speed`, `heading`) over WebSocket (`tracking:update`), persisting `TripGpsLog` and `BusLiveLocation`.
- **FR-TRK-03:** Passengers and dispatchers shall receive real-time bus positions (`tracking:location`) and proximity alerts on interactive Leaflet maps.

### 3.5 AI Traffic & ETA Prediction (FR-AI)
- **FR-AI-01:** The AI service shall classify route traffic levels and predict trip duration/ETA via `/predict/traffic`, `/predict/eta`, `/predict/combined`, and `/predict/batch`.
- **FR-AI-02:** The backend shall proxy AI predictions (`/api/v1/ai-integration/*`) and store model metadata (`AiModel`) and prediction history (`TrafficPrediction`).

### 3.6 Incidents, Notifications, Reporting & Audit (FR-GOV)
- **FR-GOV-01:** Drivers shall submit Incident reports (severity, location, description) and vehicle maintenance requests.
- **FR-GOV-02:** The system shall deliver real-time and persisted notifications (`Notification`, `NotificationUser`) with read receipts.
- **FR-GOV-03:** Administrators shall generate operational reports (trips, incidents, fleet) and inspect immutable `AuditLog` and `LoginHistory` records.

---

## 4. Non-Functional Requirements

- **NFR-01 (Performance):** REST API responses (excluding external routing) shall target `< 200 ms` p95; AI inference shall target `< 50 ms` per trip.
- **NFR-02 (Security):** Passwords hashed with `bcrypt` (12 rounds), JWT access/refresh token rotation, Helmet security headers, CORS allowlisting, and Redis-backed rate limiting.
- **NFR-03 (Accessibility & UI):** Interactive controls shall meet `>= 44px` touch targets where applicable, maintain `>= 4.5:1` text contrast, and support keyboard navigation.
- **NFR-04 (White-Label SaaS Configurability):** Brand name, logo, tagline, support email, and theme colors shall be configurable via environment variables and centralized `brand.ts` modules.
- **NFR-05 (Reliability & Observability):** Health endpoints (`/health`), structured Winston logging, and optional Sentry error/performance tracing.

