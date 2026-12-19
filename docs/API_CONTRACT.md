# SEREGELA (SBTS) — API Contract

**Base URL (Backend API):** `http://localhost:4000/api/v1`  
**Swagger / OpenAPI UI:** `http://localhost:4000/api-docs`  
**Health Check:** `GET http://localhost:4000/health`  
**WebSocket (Socket.IO):** `ws://localhost:4000`  
**AI Prediction Service (FastAPI):** `http://localhost:8000` (`http://localhost:8000/docs`)

---

## 1. Response Envelope & Conventions

All Backend REST endpoints return a consistent JSON envelope:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Human-readable error summary",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

### Authentication & Headers
- **Bearer JWT:** `Authorization: Bearer <accessToken>`
- **Content-Type:** `application/json`
- **Access Token TTL:** `15m` (configurable via `JWT_EXPIRES_IN`)
- **Refresh Token TTL:** `7d` (configurable via `JWT_REFRESH_EXPIRES_IN`)

---

## 2. Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new passenger account |
| `POST` | `/auth/login` | Public | Authenticate user (returns `accessToken`, `refreshToken`, `user`) |
| `POST` | `/auth/refresh` | Public | Rotate refresh token and issue new access token |
| `POST` | `/auth/logout` | Bearer | Revoke current refresh token |
| `GET` | `/auth/me` | Bearer | Return authenticated user profile, roles, and permissions |
| `POST` | `/auth/change-password` | Bearer | Change password for authenticated user |
| `POST` | `/auth/forgot-password` | Public | Request password reset token |
| `POST` | `/auth/reset-password` | Public | Complete password reset using token |

### Example: Login
`POST /api/v1/auth/login`
```json
{
  "email": "driver@seregela.io",
  "password": "********"
}
```

---

## 3. Users & RBAC (`/api/v1/users`, `/api/v1/rbac`)

| Method | Endpoint | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users` | `users:read` | List users with pagination and role filters |
| `POST` | `/users` | `users:create` | Create staff or passenger user |
| `GET` | `/users/:id` | `users:read` | Get single user details |
| `PATCH` | `/users/:id` | `users:update` | Update user profile or active status |
| `DELETE` | `/users/:id` | `users:delete` | Soft-delete user |
| `GET` | `/rbac/roles` | `manage_roles` | List all roles and attached permissions |
| `POST` | `/rbac/roles` | `manage_roles` | Create role |
| `GET` | `/rbac/permissions` | `manage_roles` | List all system permissions |
| `POST` | `/rbac/assign` | `manage_roles` | Assign role(s) to a user |

---

## 4. Fleet, Terminals, Routes & Stops

### Terminals (`/api/v1/terminals`)
| Method | Endpoint | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/terminals` | `view_terminals` | List all terminals |
| `POST` | `/terminals` | `manage_terminals` | Create terminal |
| `GET` | `/terminals/:id` | `view_terminals` | Get terminal details |
| `PATCH` | `/terminals/:id` | `manage_terminals` | Update terminal |
| `DELETE` | `/terminals/:id` | `manage_terminals` | Delete terminal |

### Buses (`/api/v1/buses`)
| Method | Endpoint | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/buses` | `view_fleet` | List buses (supports maintenance status filter) |
| `POST` | `/buses` | `manage_fleet` | Register new bus (`plateNumber`, `capacity`, `terminalId`) |
| `GET` | `/buses/:id` | `view_fleet` | Get bus details |
| `PATCH` | `/buses/:id` | `manage_fleet` | Update bus details |
| `PATCH` | `/buses/:id/maintenance-status` | `manage_fleet` | Update `maintenanceStatus` (`OPERATIONAL`, `MAINTENANCE`, `OUT_OF_SERVICE`) |
| `DELETE` | `/buses/:id` | `manage_fleet` | Soft-delete bus |

### Drivers (`/api/v1/drivers`)
| Method | Endpoint | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/drivers` | `view_drivers` | List drivers and license metadata |
| `POST` | `/drivers` | `manage_drivers` | Create driver profile |
| `GET` | `/drivers/:id` | `view_drivers` | Get driver details |
| `PATCH` | `/drivers/:id` | `manage_drivers` | Update driver details |
| `DELETE` | `/drivers/:id` | `manage_drivers` | Delete driver |

### Routes & Stops (`/api/v1/routes-stops`)
| Method | Endpoint | Auth / Permission | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/routes-stops/routes` | `manage_routes` | Create route with origin/destination terminals |
| `GET` | `/routes-stops/routes` | Public / Bearer | List routes |
| `GET` | `/routes-stops/routes/:id` | Public / Bearer | Get route with versions and ordered stops |
| `PATCH` | `/routes-stops/routes/:id` | `manage_routes` | Update route |
| `DELETE` | `/routes-stops/routes/:id` | `manage_routes` | Delete route |
| `POST` | `/routes-stops/stops` | `manage_routes` | Create bus stop (`stopName`, `latitude`, `longitude`) |
| `GET` | `/routes-stops/stops` | Public / Bearer | List stops |
| `GET` | `/routes-stops/stops/nearby` | Public | Find nearby stops by `lat`, `lng`, `radiusKm` |
| `PUT` | `/routes-stops/routes/:id/stops` | `manage_routes` | Replace ordered stops on a route version |
| `POST` | `/routes-stops/routes/plan` | Public | Plan passenger routes between `origin` and `destination` |
| `POST` | `/routes-stops/routes/plan-by-address` | Public | Plan passenger routes using geocoded address inputs |

---

## 5. Scheduling, Shifts, Assignments & Handovers

| Module | Base Prefix | Key Endpoints |
| :--- | :--- | :--- |
| **Pricing** | `/pricing` | `GET /pricing`, `POST /pricing`, `PATCH /pricing/:id`, `DELETE /pricing/:id` |
| **Schedules** | `/schedules` | `GET /schedules`, `POST /schedules`, `GET /schedules/:id`, `PATCH /schedules/:id`, `DELETE /schedules/:id` |
| **Shifts** | `/shifts` | `GET /shifts`, `POST /shifts`, `GET /shifts/:id`, `PATCH /shifts/:id`, `DELETE /shifts/:id` |
| **Bus-Driver Assignments** | `/bus-driver-assignments` | `GET /`, `POST /`, `POST /with-shift`, `GET /:id`, `PATCH /:id`, `DELETE /:id` |
| **Bus-Route Assignments** | `/bus-route-assignments` | `GET /`, `GET /schedule-check`, `POST /`, `PATCH /:id`, `PATCH /:id/deactivate`, `DELETE /:id` |
| **Key Handovers** | `/key-handovers` | `GET /`, `POST /`, `GET /next-driver`, `PATCH /:id/accept`, `PATCH /:id/reject` |
| **Dispatch** | `/dispatch` | `POST /dispatch/generate` (auto-generates trips from active schedules & assignments) |

---

## 6. Trips & Live GPS Tracking

### Trips (`/api/v1/trips`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/trips` | List trips (filter by `status`, `driverId`, `busId`, `date`) |
| `GET` | `/trips/preview-schedule` | Preview scheduled trips before generation |
| `POST` | `/trips` | Create a trip |
| `GET` | `/trips/:id` | Get trip details & GPS logs |
| `PATCH` | `/trips/:id/start` | Start scheduled trip (`IN_PROGRESS`) |
| `PATCH` | `/trips/:id/pause` | Pause active trip (`PAUSED`) |
| `PATCH` | `/trips/:id/resume` | Resume paused trip (`IN_PROGRESS`) |
| `PATCH` | `/trips/:id/end` | Complete trip (`COMPLETED`) |
| `PATCH` | `/trips/:id/cancel` | Cancel trip (`CANCELLED`) |
| `DELETE` | `/trips/:id` | Delete trip |

### Live Tracking (`/api/v1/tracking`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/tracking` | Get latest live GPS locations for all active buses |
| `GET` | `/tracking/:busId` | Get latest live GPS location for a specific bus |

### WebSocket Events (`ws://localhost:4000`)
- **Client → Server:**
  - `tracking:update` — Driver emits `{ busId, tripId, latitude, longitude, speed, heading }`
  - `tracking:subscribe` — Subscribe to live bus room(s)
- **Server → Client:**
  - `tracking:location` — Broadcasts real-time bus coordinates to passengers and dispatchers
  - `notification:new` — Pushes real-time proximity, handover, or incident alerts

---

## 7. Incidents, Notifications, Dashboard, Reports & Audit

| Module | Base Prefix | Key Endpoints |
| :--- | :--- | :--- |
| **Incidents** | `/incidents` | `GET /incidents`, `POST /incidents`, `PATCH /incidents/:id/status` |
| **Notifications** | `/notifications` | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/broadcast` |
| **Dashboard** | `/dashboard` | `GET /dashboard/stats`, `GET /dashboard/recent-activity` |
| **Reports** | `/reports` | `GET /reports/trips`, `GET /reports/incidents`, `GET /reports/fleet`, `GET /reports/history`, `GET /reports/stats`, `POST /reports/history` |
| **Audit Logs** | `/audit` | `GET /audit`, `GET /audit/:id`, `GET /audit/entity/:entityName/:entityId` |

---

## 8. AI Integration & FastAPI ML Service

### Backend Proxy (`/api/v1/ai-integration`, `/api/v1/ai-prediction`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/ai-integration/health` | Check AI microservice connectivity and loaded model status |
| `POST` | `/ai-integration/predict/traffic` | Predict congestion level (`Light`, `Moderate`, `Heavy`) |
| `POST` | `/ai-integration/predict/eta` | Predict trip duration and arrival time |
| `POST` | `/ai-integration/predict/combined` | Combined traffic + ETA + confidence prediction |
| `POST` | `/ai-integration/predict/batch` | Batch prediction for multiple trips |
| `GET` | `/ai-prediction/models` | List registered ML models (`AiModel`) |
| `GET` | `/ai-prediction/models/active` | Get currently active ML model |
| `PATCH` | `/ai-prediction/models/:id/activate` | Activate an ML model version |
| `GET` | `/ai-prediction/predictions` | Query stored `TrafficPrediction` records |

### FastAPI AI Service (`http://localhost:8000`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns `{ status, models_loaded, timestamp }` |
| `POST` | `/predict/traffic` | Traffic classification (`traffic_classifier.pkl`) |
| `POST` | `/predict/eta` | ETA regression (`eta_predictor.pkl`) |
| `POST` | `/predict/combined` | Combined traffic + ETA response |
| `POST` | `/predict/batch` | Batch prediction for `trips[]` |
| `POST` | `/train` | Synchronize and report model training metrics |

