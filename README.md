<div align="center">

<img src="docs/assets/seregela-logo.png" alt="SEREGELA Logo" width="160" />

# SEREGELA

**AI-Powered Smart Bus Transportation System (SBTS)**

*Real-time GPS fleet tracking, ML traffic & ETA prediction, driver cockpit operations, and a map-first passenger experience.*

<p>
  <a href="https://github.com/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS/stargazers">
    <img src="https://img.shields.io/github/stars/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS?style=flat-square&color=0F2557" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS/network/members">
    <img src="https://img.shields.io/github/forks/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS?style=flat-square&color=2563EB" alt="GitHub Forks" />
  </a>
  <a href="https://github.com/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS/graphs/contributors">
    <img src="https://img.shields.io/github/contributors/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS?style=flat-square&color=0A66A6" alt="Contributors" />
  </a>
  <a href="https://github.com/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS/commits/main">
    <img src="https://img.shields.io/github/last-commit/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS?style=flat-square&color=15803D" alt="Last Commit" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-0F2557?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20.x" />
  <img src="https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.11+" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.x" />
</p>

<p>
  <a href="https://seregela-passenger.vercel.app">Passenger App</a> •
  <a href="https://seregela-staff-app.vercel.app">Staff & Driver Portal</a> •
  <a href="https://seregela-1.onrender.com/api-docs">API Docs (Swagger)</a> •
  <a href="#getting-started">Quick Start</a> •
  <a href="docs/API_CONTRACT.md">API Reference</a> •
  <a href="docs/SDD.md">Architecture (SDD)</a> •
  <a href="docs/deployment-guide.md">Deployment Guide</a>
</p>

</div>

---

<div align="center">
  <img src="docs/assets/hero-demo.gif" alt="SEREGELA Platform Demonstration — Passenger App, Driver Cockpit & Admin Analytics" width="920" />
</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Live Demo & Product Access](#live-demo--product-access)
- [Features](#features)
- [Screenshots & Visual Showcase](#screenshots--visual-showcase)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Testing & Code Quality](#testing--code-quality)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License & Acknowledgements](#license--acknowledgements)

---

## Project Overview

**SEREGELA (SBTS)** is a full-stack, white-label Smart Bus Transportation System built as a Turborepo monorepo. It connects commuters, bus drivers, dispatchers, and fleet administrators on a unified real-time platform.

### The Problem
Urban bus commuters frequently deal with unpredictable arrival times, opaque route transfers, and zero visibility into live vehicle locations. Meanwhile, transit operators struggle with manual shift handovers, fragmented incident reporting, and static schedules that ignore real-time traffic conditions.

### How SEREGELA Solves It
- **For Commuters:** A map-first Passenger App featuring stop-to-stop route planning, nearby stop discovery, live WebSocket bus markers, stop proximity alerts, and AI-predicted arrival times.
- **For Drivers:** A dedicated Driver Cockpit for accepting digital key handovers, starting/pausing/ending trips, streaming GPS telemetry, and reporting incidents or vehicle defects to dispatch.
- **For Dispatchers & Admins:** An operations portal for managing terminals, buses, drivers, versioned bidirectional routes, fare pricing, schedules, shifts, automatic trip dispatch, RBAC permissions, and audit trails.
- **AI Intelligence:** A FastAPI microservice running trained `scikit-learn` / `XGBoost` / `LightGBM` models for congestion classification and ETA regression.

---

## Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts,tailwind,vite,nodejs,express,prisma,postgres,redis,python,fastapi,sklearn,docker,git&perline=7" alt="Technology Stack Icons" />
</p>

| Layer | Technologies & Verified Versions |
| :--- | :--- |
| **Frontend (Passenger App)** | React `19.2`, TypeScript `5.x`, Vite `5.x`, Tailwind CSS `4.x`, React Router `7.18`, Leaflet `1.9.4`, Socket.IO Client `4.8`, Capacitor `8.5` (Android/iOS) |
| **Frontend (Staff & Driver Portal)** | React `18.2`, TypeScript `5.3`, Vite `5.1`, Tailwind CSS `3.4`, TanStack Query `5.22`, Zustand `4.5`, React Hook Form + Zod, Recharts `2.12`, Leaflet `1.9.4`, jsPDF `4.2` |
| **Backend API & Realtime** | Node.js `20.x`, Express `4.19`, TypeScript `5.5`, Socket.IO `4.7`, Zod `3.23`, Swagger/OpenAPI, Winston, Sentry, PM2 |
| **Database & Caching** | PostgreSQL `16`, Prisma ORM `5.16` (30 models), Redis `7` (`ioredis` `5.4`, `rate-limit-redis`) |
| **AI / ML Service** | Python `3.11+`, FastAPI `0.104`, Uvicorn `0.24`, Pydantic `2.5`, scikit-learn `1.3.2`, XGBoost `2.0.2`, LightGBM `4.1.0`, Pandas, GeoPandas, OSMnx, GTFS-Kit |
| **DevOps & Tooling** | Turborepo `2.10`, Docker & Docker Compose, GitLab CI (`.gitlab-ci.yml`), Jest `29.7`, Supertest `7.0`, ESLint, Prettier |

---

## Live Demo & Product Access

| Service | Live URL | Local URL | Notes |
| :--- | :--- | :--- | :--- |
| **Passenger App** | [seregela-passenger.vercel.app](https://seregela-passenger.vercel.app) | `http://localhost:5175` | Map-first commuter app (Auth & Guest mode) |
| **Staff & Driver Portal** | [seregela-staff-app.vercel.app](https://seregela-staff-app.vercel.app) | `http://localhost:5173` | Admin Dashboard (`/dashboard`) & Driver Cockpit (`/driver`) |
| **Backend REST & WS** | [seregela-1.onrender.com](https://seregela-1.onrender.com/health) | `http://localhost:4000` | Swagger UI at [seregela-1.onrender.com/api-docs](https://seregela-1.onrender.com/api-docs) |
| **AI Prediction API** | Internal Render Service | `http://localhost:8000` | FastAPI ML service (proxied via `/api/v1/ai-integration`) |

*Authentication uses JWT Bearer tokens (`15m` access token, `7d` refresh token). Do not commit real credentials or secrets.*

---

## Features

### Implemented Features
- **Map-First Passenger Dashboard (`@sbts/passenger-app`):** Interactive Leaflet map (`RealGoogleMap`), collapsible `Where to?` planner with origin/destination swap, GPS nearest-stop detection, `Find bus stop` directory, and live bus telemetry.
- **Driver Cockpit (`@sbts/staff-app` → `/driver`):** 3-column workspace with `Today's Trips`, `Quick Actions` (Incident, Dispatch, Maintenance, Key Handover, Key Status), `Live Route Map View`, and `Current Trip` stop timeline.
- **Admin & Dispatch Portal (`@sbts/staff-app` → `/dashboard`):** Full CRUD for Terminals, Buses, Drivers, Routes/Stops (bidirectional `RouteVersion`), Pricing (base/peak/off-peak), Schedules, Shifts, Bus-Driver & Bus-Route Assignments, Dispatch trip generation, Live Tracking, Reports, RBAC, and Audit Logs.
- **Real-Time WebSocket Tracking:** Socket.IO streaming (`tracking:update` → `tracking:location` & `notification:new`) backed by `BusLiveLocation` and `TripGpsLog`.
- **AI Traffic & ETA Service (`apps/ai-service`):** FastAPI endpoints (`/predict/traffic`, `/predict/eta`, `/predict/combined`, `/predict/batch`, `/train`) proxied through `/api/v1/ai-integration/*`.
- **Security & Account Lifecycle:** Bcrypt password hashing, account lockout protection, forced first-login password change (`/change-password`), password reset tokens, and in-app Settings password updates.

### In-Progress Features
- **Mobile Native Packaging:** Capacitor `8.5` configuration (`cap:sync`, Android/iOS targets) in `apps/passenger-app`.
- **Automated Model Retraining Pipeline:** Extending `apps/ai-service/train_models.py` and `/train` for scheduled retraining on live `TripGpsLog` telemetry.

### Planned Features
- [x] **Public Cloud Demo Deployment:** Live Passenger & Staff apps on Vercel and Backend API on Render.
- [ ] **Amharic Localization (i18n):** Full English / Amharic UI toggle across Passenger and Driver apps.
- [ ] **Email / SMS Gateway Integration:** Production delivery for password reset tokens and rider alerts.

---

## Screenshots & Visual Showcase

### Passenger App — Map-First Dashboard (`@sbts/passenger-app`)
<p align="center">
  <img src="docs/assets/screenshots/passenger-dashboard.png" alt="SEREGELA Passenger App Map-First Dashboard" width="920" />
</p>
<p align="center"><em>Map-first commuter workspace with origin/destination route planning, AI traffic confidence, recommended routes, and live bus ETA telemetry.</em></p>

### Driver Cockpit (`@sbts/staff-app` → `/driver`)
<p align="center">
  <img src="docs/assets/screenshots/driver-cockpit.png" alt="SEREGELA Driver Cockpit" width="920" />
</p>
<p align="center"><em>Three-column driver cockpit featuring pending key handover alerts, Today's Trips, Quick Actions, Live Route Map View, and the active stop timeline.</em></p>

### Admin Portal — Analytics & Reports (`@sbts/staff-app` → `/dashboard`)
<p align="center">
  <img src="docs/assets/screenshots/admin-analytics.png" alt="SEREGELA Admin Analytics and Reports" width="920" />
</p>
<p align="center"><em>Operations & Admin analytics dashboard with live trip metrics, performance trends, and CSV/JSON/PDF report generation.</em></p>

---

## Architecture

SEREGELA separates client SPAs, the Node.js API & WebSocket gateway, the Python ML microservice, PostgreSQL, and Redis into clean, decoupled boundaries.

```mermaid
flowchart LR
    P["Passenger App\nReact + Vite + Leaflet\n:5175"] -->|REST /api/v1 & Socket.IO| API["Backend API & WS\nNode.js + Express + Prisma\n:4000"]
    S["Staff & Driver Portal\nReact + Vite + Leaflet\n:5173"] -->|REST /api/v1 & Socket.IO| API
    API -->|Prisma ORM| DB[("PostgreSQL 16\n30 Models")]
    API -->|Cache & Rate Limit| REDIS[("Redis 7")]
    API -->|HTTP JSON| AI["AI Service\nFastAPI + scikit-learn\n:8000"]
```

### Real-Time GPS & Alert Flow

```mermaid
sequenceDiagram
    participant D as Driver Cockpit
    participant WS as Socket.IO Server
    participant DB as PostgreSQL
    participant P as Passenger App

    D->>WS: emit("tracking:update", { busId, tripId, lat, lng, speed })
    WS->>DB: Upsert BusLiveLocation & append TripGpsLog
    WS-->>P: broadcast("tracking:location", { busId, lat, lng, speed })
    P->>P: Update Leaflet bus marker & evaluate stop proximity
```

### Database Entity-Relationship Diagram (30 Prisma Models)

<p align="center">
  <img src="docs/database-er-diagram.png" alt="SEREGELA Database ER Diagram" width="100%" />
</p>

For deeper architectural details, see [docs/SDD.md](docs/SDD.md).

---

## Project Structure

```text
AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS/
├── apps/
│   ├── ai-service/              # Python FastAPI ML microservice (traffic & ETA models)
│   │   ├── app/
│   │   │   ├── main.py          # FastAPI entrypoint & prediction endpoints
│   │   │   ├── models/          # Trained .pkl model artifacts
│   │   │   └── utils/           # Feature engineering, model loader, validators
│   │   ├── notebooks/           # GTFS setup, EDA, feature engineering, training scripts
│   │   ├── train_models.py      # Standalone model training script
│   │   └── requirements.txt
│   ├── backend/                 # Node.js / Express / Prisma / Socket.IO API
│   │   ├── src/
│   │   │   ├── app.ts           # Express middleware & /api/v1 route mounting
│   │   │   ├── common/          # Error handling, response helpers, test-utils
│   │   │   ├── config/          # Env, CORS, Socket.IO, Sentry
│   │   │   ├── modules/         # 25 vertical feature modules (auth, rbac, trips, tracking, etc.)
│   │   │   └── prisma/          # schema.prisma (30 models) & migrations
│   │   ├── Dockerfile
│   │   ├── docker-compose.yml   # Postgres 16, Redis 7, Backend API
│   │   ├── ecosystem.config.js  # PM2 cluster configuration
│   │   └── Makefile
│   ├── passenger-app/           # React + Vite + Capacitor commuter app
│   │   ├── public/logo.png
│   │   └── src/
│   │       ├── features/        # auth, dashboard, notifications, profile, route-search, tickets, trip-tracking
│   │       ├── layouts/         # PassengerLayout.tsx
│   │       └── pages/           # LandingPage, DashboardPage, AuthPage, HistoryPage, etc.
│   └── staff-app/               # React + Vite admin & driver portal
│       └── src/
│           ├── features/admin/  # Operations, fleet, routes, schedules, dispatch, RBAC, reports
│           ├── features/driver/ # Driver cockpit, live route map, handovers, incidents
│           └── pages/           # Login, ChangePassword, ForgotPassword
├── docs/                        # SRS, SDD, API_CONTRACT, deployment-guide, user-manual, ER diagram
│   └── assets/                  # Project logo & screenshots directory
├── infra/                       # Docker & GitHub Actions infrastructure configs
├── package.json                 # Turborepo workspace root
└── turbo.json
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- **Python** `>= 3.11` (`venv`)
- **PostgreSQL 16** and **Redis 7** (or **Docker** + **Docker Compose**)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/sisiyotakele/AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS.git
cd AI-BASED-SMART-BUS-TRANSPORTATION-SYSTEM-SBTS
npm install
```

### 2. Configure Environment Variables
Create `.env` files from the provided examples (never commit `.env` files with real secrets):

- **Backend:** `cp apps/backend/.env.example apps/backend/.env`
  - Configure `DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL=http://localhost:8000`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `CORS_ORIGIN`.
- **Passenger App:** `cp apps/passenger-app/.env.example apps/passenger-app/.env`
- **Staff App:** `cp apps/staff-app/.env.example apps/staff-app/.env`

### 3. Option A — Start Backend + DB + Redis with Docker Compose
```bash
cd apps/backend
docker compose up -d --build
docker compose exec backend npx prisma migrate deploy
```

### 4. Option B — Run Services Locally

#### Database & Backend API (`:4000`)
```bash
cd apps/backend
npx prisma generate
npx prisma migrate deploy
npm run dev
```

#### AI Prediction Service (`:8000`)
```bash
cd apps/ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### Staff & Driver Portal (`:5173`) and Passenger App (`:5175`)
```bash
# Staff & Driver Portal
npm --workspace=@sbts/staff-app run dev

# Passenger App (in another terminal)
npm --workspace=@sbts/passenger-app run dev -- --port 5175
```

---

## API Documentation

- **Interactive Swagger UI (Backend):** `http://localhost:4000/api-docs`
- **Interactive FastAPI Docs (AI Service):** `http://localhost:8000/docs`
- **Full Endpoint Reference:** [docs/API_CONTRACT.md](docs/API_CONTRACT.md)

### Selected Core Endpoints (`/api/v1`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate user (returns `accessToken`, `refreshToken`, `mustChangePassword`) |
| `POST` | `/auth/change-password` | Change password for authenticated user |
| `GET` | `/routes-stops/stops/nearby` | Find nearby stops by coordinates |
| `POST` | `/routes-stops/routes/plan` | Plan transit routes between origin and destination |
| `POST` | `/dispatch/generate` | Generate scheduled trips from active assignments |
| `PATCH` | `/trips/:id/start` | Start a scheduled trip (`IN_PROGRESS`) |
| `GET` | `/tracking` | Fetch live GPS locations of all active buses |
| `POST` | `/ai-integration/predict/combined` | Get combined AI traffic congestion & ETA prediction |

---

## Testing & Code Quality

The backend includes **21 Jest unit, integration, flow, and concurrency test suites** under `apps/backend/src/modules/*/test/`:

```bash
# Run all backend Jest tests
npm --workspace=@sbts/backend test

# Run unit or integration suites separately
npm --workspace=@sbts/backend run test:unit
npm --workspace=@sbts/backend run test:integration

# Typecheck & lint
npm --workspace=@sbts/backend run typecheck
npm --workspace=@sbts/backend run lint
npm --workspace=@sbts/staff-app run lint

# Production builds across all TypeScript workspaces
npm --workspace=@sbts/backend run build
npm --workspace=@sbts/passenger-app run build
npm --workspace=@sbts/staff-app run build
```

---

## Roadmap

- [x] Multi-app Turborepo monorepo (`backend`, `ai-service`, `staff-app`, `passenger-app`)
- [x] PostgreSQL + Prisma 30-model schema & migrations
- [x] JWT authentication, RBAC permissions, login history, and audit logging
- [x] Real-time Socket.IO GPS tracking and stop proximity alerts
- [x] FastAPI ML microservice for traffic classification & ETA prediction
- [x] SEREGELA white-label branding and redesigned Passenger & Driver UIs
- [x] Complete technical docs (`SRS.md`, `SDD.md`, `API_CONTRACT.md`, `deployment-guide.md`, `user-manual.md`, `database-er-diagram.png`)
- [x] Hero demonstration GIF, high-resolution screenshots, and MIT `LICENSE`
- [x] Deploy live environment on Vercel & Render and publish demo URLs
- [ ] Enable automated Jest & pytest execution in CI pipeline

---

## Contributing

Contributions are welcome!

1. **Fork** the repository and clone your fork.
2. **Create a feature branch:**
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Follow project conventions:**
   - Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
   - Ensure TypeScript builds (`npm run build`) and linters pass before opening a PR.
4. **Open a Pull Request** targeting `main` with a clear summary and verification steps.
5. **Report Issues** via GitHub Issues with reproduction steps and environment details.

---

## License & Acknowledgements

- **License:** Distributed under the [MIT License](LICENSE).
- **Contributors:** Built by `@sisiyotakele`, `@sonte`, `@Biruk`, and `@bitanya` (verified from repository commit history).
- **Mapping & Routing:** Powered by [Leaflet](https://leafletjs.com/) and [OSRM](https://project-osrm.org/).

