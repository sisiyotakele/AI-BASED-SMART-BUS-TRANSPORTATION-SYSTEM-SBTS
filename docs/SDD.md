# SEREGELA (SBTS) — Software Design Document (SDD)

## 1. System Architecture Overview

SEREGELA (SBTS) follows a modular monorepo architecture separating client SPAs, the core Node.js/Express API & WebSocket server, the Python/FastAPI machine learning service, PostgreSQL persistence, and Redis state/caching.

```mermaid
flowchart LR
    P["Passenger App\n(React + Vite + Leaflet)\n:5175"] -->|REST /api/v1 & Socket.IO| API["Backend API & WS\n(Node.js + Express + Prisma)\n:4000"]
    S["Staff & Driver Portal\n(React + Vite + Leaflet)\n:5173"] -->|REST /api/v1 & Socket.IO| API
    API -->|Prisma ORM| DB[("PostgreSQL 16\n30 Models")]
    API -->|Cache & Rate Limit| REDIS[("Redis 7")]
    API -->|HTTP JSON| AI["AI Service\n(FastAPI + scikit-learn)\n:8000"]
```

---

## 2. Backend Module Design (`apps/backend/src/modules`)

Each domain is organized into vertical feature modules following a clean layered pattern:
- **`*.routes.ts`**: Express router, authentication middleware, `requirePermission(...)` RBAC guards, and Zod request validation.
- **`*.controller.ts`**: HTTP request/response mapping using standardized `successResponse` / `errorResponse` helpers.
- **`*.service.ts`**: Business logic, transaction orchestration, WebSocket event emission, and AI service integration.
- **`*.repository.ts`** *(where applicable)*: Prisma database queries isolated from HTTP concerns.
- **`*.validation.ts`**: Zod schemas for body, params, and query validation.

### Core Modules
| Domain | Modules |
| :--- | :--- |
| **Security & Access** | `auth`, `users`, `rbac`, `audit` |
| **Transit Network** | `terminals`, `buses`, `drivers`, `routes-stops`, `pricing` |
| **Operations & Dispatch** | `schedules`, `shifts`, `bus-driver-assignments`, `bus-route-assignments`, `key-handovers`, `dispatch`, `trips` |
| **Real-Time & Safety** | `tracking`, `incidents`, `notifications` |
| **Intelligence & Analytics** | `ai-integration`, `ai-prediction`, `dashboard`, `reporting` |

---

## 3. Database Design

The PostgreSQL database is managed via Prisma (`apps/backend/src/prisma/schema.prisma`) and comprises **30 models** across four domains:
1. **Identity, Auth & RBAC:** `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `RefreshToken`, `LoginHistory`
2. **Fleet & Infrastructure:** `Terminal`, `Bus`, `Route`, `RouteVersion`, `Stop`, `RouteStop`, `Price`
3. **Scheduling & Operations:** `Schedule`, `Shift`, `BusDriverAssignment`, `BusRouteAssignment`, `KeyHandover`, `Trip`
4. **Telemetry, AI & Governance:** `TripGpsLog`, `BusLiveLocation`, `Incident`, `Notification`, `NotificationUser`, `Report`, `ReportDownload`, `AiModel`, `TrafficPrediction`, `AuditLog`

![Database ER Diagram](./database-er-diagram.png)

---

## 4. Real-Time Tracking & Trip Data Flow

```mermaid
sequenceDiagram
    participant D as Driver Cockpit
    participant WS as Socket.IO Server
    participant DB as PostgreSQL
    participant P as Passenger App

    D->>WS: emit("tracking:update", { busId, tripId, lat, lng, speed })
    WS->>DB: Upsert BusLiveLocation & append TripGpsLog
    WS-->>P: broadcast("tracking:location", { busId, lat, lng, speed })
    P->>P: Update Leaflet bus marker & evaluate stop proximity alert
```

---

## 5. AI Prediction Pipeline (`apps/ai-service`)

1. **Feature Engineering (`app/utils/feature_engineering.py`):** Extracts spatial distance (Haversine), temporal features (hour of day, day of week, peak-hour flags), and route statistics from `TripRequest`.
2. **Traffic Classification (`traffic_classifier.pkl`):** Predicts congestion category (`Light`, `Moderate`, `Heavy`) and probability confidence.
3. **ETA Regression (`eta_predictor.pkl`):** Estimates trip duration in minutes and computes projected arrival timestamp.
4. **Model Management:** Models and metadata (`.pkl`) are loaded once via `ModelLoader` at FastAPI startup and exposed through `/predict/traffic`, `/predict/eta`, `/predict/combined`, and `/predict/batch`.

---

## 6. Frontend Architecture

### 6.1 Passenger App (`apps/passenger-app`)
- **Map-First Workspace:** `DashboardPage` renders `LiveMapView` (`RealGoogleMap` via Leaflet) with a floating `CollapsibleSidePanel` (`Plan a trip` and `Find bus stop` tabs).
- **Header & Utilities:** `PassengerLayout` provides global stop/place search (`/` shortcut), trip history popover, notifications popover, and profile/sign-in state.

### 6.2 Staff & Driver Portal (`apps/staff-app`)
- **Driver Cockpit (`features/driver/pages/MyTripPage.tsx`):** 3-column workspace (Today's Trips + Quick Actions | Live Route Map View + 4-cell telemetry strip | Current Trip + Stop Timeline), plus modals for Incidents, Dispatch, Maintenance, Key Handover, and End Trip.
- **Admin Dashboard (`features/admin/`):** Sidebar-driven management views for Fleet, Routes/Stops, Schedules, Dispatch, Live Tracking, AI Predictions, Reports, RBAC, and Audit Logs.

