# SEREGELA (SBTS) — Deployment Guide

This guide covers deploying the **SEREGELA Smart Bus Transportation System (SBTS)** monorepo across local development, Docker Compose, and production environments.

---

## 1. Architecture & Service Ports

| Service | Workspace / Path | Technology | Default Port |
| :--- | :--- | :--- | :--- |
| **Backend API** | `apps/backend` | Node.js 20, Express, Prisma, Socket.IO | `4000` |
| **AI Prediction Service** | `apps/ai-service` | Python 3.11+, FastAPI, scikit-learn, Uvicorn | `8000` |
| **Staff & Driver Portal** | `apps/staff-app` | React 18, Vite, Tailwind CSS | `5173` |
| **Passenger App** | `apps/passenger-app` | React 18, Vite, Tailwind CSS, Leaflet | `5175` |
| **PostgreSQL** | Docker / Managed | PostgreSQL 16 | `5432` |
| **Redis** | Docker / Managed | Redis 7 (Rate limiting, caching, pub/sub) | `6379` |

---

## 2. Prerequisites

- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- **Python** `>= 3.11` with `venv`
- **PostgreSQL 16** and **Redis 7** (or Docker + Docker Compose)
- **PM2** (optional, for bare-metal Node.js cluster deployment)

---

## 3. Environment Configuration

### Backend (`apps/backend/.env`)
Copy `apps/backend/.env.example` (or `.env.production.example` for production) and configure:
```env
NODE_ENV=production
PORT=4000
API_PREFIX=/api/v1

DATABASE_URL="postgresql://sbts_user:sbts_password@localhost:5432/sbts_db?schema=public"
REDIS_URL="redis://localhost:6379"
AI_SERVICE_URL="http://localhost:8000"

JWT_SECRET="<minimum-32-character-random-secret>"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="<minimum-32-character-random-secret>"
JWT_REFRESH_EXPIRES_IN="7d"

CORS_ORIGIN="https://staff.seregela.io,https://app.seregela.io"
BCRYPT_ROUNDS=12
```

### Frontend Apps (`apps/staff-app/.env` & `apps/passenger-app/.env`)
Configure API base URL and white-label brand variables:
```env
VITE_API_URL="https://api.seregela.io/api/v1"
VITE_SOCKET_URL="https://api.seregela.io"
VITE_APP_NAME="SEREGELA"
VITE_APP_SHORT_NAME="SEREGELA"
VITE_APP_TAGLINE="Smart Bus Transportation System"
VITE_SUPPORT_EMAIL="support@seregela.io"
```

---

## 4. Option A: Docker Compose Deployment (Backend + Postgres + Redis)

1. Navigate to `apps/backend`:
   ```bash
   cd apps/backend
   ```
2. Set production secrets in environment or `.env`:
   ```bash
   export JWT_SECRET="your-strong-32-char-secret"
   export JWT_REFRESH_SECRET="your-strong-32-char-refresh-secret"
   export CORS_ORIGIN="http://localhost:5173,http://localhost:5175"
   ```
3. Start PostgreSQL, Redis, and the Backend API:
   ```bash
   docker compose up -d --build
   ```
4. Run Prisma database migrations:
   ```bash
   docker compose exec backend npx prisma migrate deploy
   ```
5. Verify health:
   ```bash
   curl http://localhost:4000/health
   ```

---

## 5. Option B: Bare-Metal / VM Deployment (PM2 + Uvicorn + Nginx)

### Step 1: Install Monorepo Dependencies
From the repository root:
```bash
npm install
```

### Step 2: Database Setup & Backend Build
```bash
cd apps/backend
npx prisma generate
npx prisma migrate deploy
npm run build
```
Start with PM2 cluster mode (`apps/backend/ecosystem.config.js`):
```bash
pm2 start ecosystem.config.js --env production
pm2 save
```

### Step 3: AI Prediction Microservice (`apps/ai-service`)
```bash
cd apps/ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```
Ensure trained `.pkl` artifacts exist in `apps/ai-service/app/models/` (`traffic_classifier.pkl`, `eta_predictor.pkl`, `traffic_label_encoder.pkl`). If retraining is needed, run:
```bash
python train_models.py
```
Start the FastAPI service:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
```

### Step 4: Build & Serve Frontend Apps
Build both SPAs from the monorepo root:
```bash
npm --workspace=@sbts/staff-app run build
npm --workspace=@sbts/passenger-app run build
```
Serve the static bundles (`apps/staff-app/dist` and `apps/passenger-app/dist`) behind Nginx/Caddy with SPA fallback (`try_files $uri $uri/ /index.html;`) and reverse-proxy `/api/v1` and `/socket.io` to `http://127.0.0.1:4000`.

---

## 6. Post-Deployment Verification

1. **Backend Health:** `GET http://localhost:4000/health` returns `200 OK`.
2. **Swagger Docs:** `GET http://localhost:4000/api-docs` loads OpenAPI specification.
3. **AI Service Health:** `GET http://localhost:8000/health` confirms `models_loaded` are `true`.
4. **Backend AI Proxy:** `GET http://localhost:4000/api/v1/ai-integration/health` returns healthy status.
5. **Frontend Bundles:** Both `staff-app` and `passenger-app` load without console or CORS errors, and Socket.IO establishes a WebSocket connection.

