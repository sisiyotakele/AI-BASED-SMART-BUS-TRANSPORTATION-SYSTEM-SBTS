# SEREGELA (SBTS) — User Manual

Welcome to **SEREGELA — Smart Bus Transportation System**. This manual explains how to use the **Passenger App**, **Driver Cockpit**, and **Operations & Admin Portal**.

---

## 1. Passenger App (`@sbts/passenger-app`)

### 1.1 Getting Started
- Open the Passenger App and either **Sign in** / **Register** (`/auth`) or continue as a **Guest Commuter** to explore routes and live buses on the map.
- Use the top search bar (press `/` on desktop) to quickly jump to any bus stop, route, or destination.

### 1.2 Planning a Trip
1. In the left **`Where to?`** panel, select the **Plan a trip** tab.
2. Enter your **Origin** (or click the locate icon inside the origin field to auto-detect your nearest bus stop via GPS) and **Destination**.
3. Click the **Swap** button (`⇅`) to reverse origin and destination at any time.
4. Click **Find routes** to view ranked route options showing route code, stop count, ride duration, fare, traffic status, and **Arrives in** ETA.
5. Click **Track live** on any route card to highlight the route on the map and monitor the live bus position, speed, and AI ETA.

### 1.3 Finding Nearby Bus Stops
1. Switch to the **Find bus stop** tab in the left panel.
2. Browse nearby stops sorted by distance, along with the routes and upcoming arrival times at each stop.
3. Click any stop to view incoming buses and tap **Track live** on a specific bus.

### 1.4 History, Notifications & Profile (Signed-in Users)
- **Trip history:** Click **Trip history** in the top header to view recent completed rides and fares, or open `/history` for the full list.
- **Notifications:** Click the bell icon to view proximity alerts and service updates.
- **Profile:** Click your profile pill in the header to view/edit account details or sign out.

---

## 2. Driver Cockpit (`@sbts/staff-app` → `/driver`)

### 2.1 Signing In & Key Handover
1. Sign in at `/login` with your driver credentials.
2. If an outgoing driver has initiated a vehicle key transfer, a **Key Handover Pending!** banner appears below the header. Click **Action** to inspect vehicle condition notes and accept the keys before starting your shift.

### 2.2 Running a Trip
- **Left Column (`Today's Trips` & `Quick Actions`):**
  - View all assigned trips for the day (`Completed`, `In progress`, `Scheduled`) and click any trip to preview or select it.
- **Center Column (`Live Route Map View`):**
  - Monitor your live GPS position, route polyline, stop markers, and the 4-cell bottom telemetry strip (**Assigned Bus**, **Route**, **Stops**, **Next Key Taker**).
- **Right Column (`Current Trip` & `Stop Timeline`):**
  - Click **Start trip** when ready, **Pause Trip** / **Resume Trip** during breaks, or **End Trip** upon reaching the final terminal.
  - Click **Open map view** for full-screen turn-by-turn navigation (`/driver/route-map`).

### 2.3 Quick Actions
- **Report Incident:** Submit traffic blocks, passenger/safety issues, or emergencies with severity level to dispatch.
- **Contact Dispatch:** Call the control room directly or send an immediate emergency alert.
- **Vehicle Problem:** Log mechanical or maintenance issues for your assigned bus.
- **Key Handover:** Transfer vehicle keys and condition status to the next shift driver.
- **Key Status:** Review incoming or pending key handovers.

---

## 3. Operations & Admin Portal (`@sbts/staff-app` → `/dashboard`)

### 3.1 Operations & Dispatch
- **Dashboard (`/dashboard`):** View fleet-wide KPIs, active trips, and recent operational activity.
- **Live Tracking (`/dashboard/tracking`):** Monitor all active buses across the city in real time.
- **Schedules & Shifts (`/dashboard/schedules`, `/dashboard/shifts`):** Configure recurring route departure schedules and driver shift windows.
- **Assignments (`/dashboard/bus-route-assignments`, `/dashboard/bus-driver-assignments`):** Pair buses with routes and drivers with automatic schedule conflict checks.
- **Trips (`/dashboard/trips`):** Preview schedules, generate daily trips, and inspect trip GPS logs.

### 3.2 Fleet & Network Management
- **Terminals (`/dashboard/terminals`), Routes (`/dashboard/routes`), Stops (`/dashboard/stops`):** Manage hub terminals, versioned bidirectional routes, ordered stops, and coordinates.
- **Buses (`/dashboard/buses`) & Drivers (`/dashboard/drivers`):** Register buses, track maintenance status (`Operational`, `Maintenance`, `Out of Service`), and manage driver licenses.
- **Pricing (`/dashboard/pricing`):** Configure base, peak, and off-peak fares per route or stop pair.

### 3.3 AI, Analytics & Administration
- **AI Predictions (`/dashboard/ai-predictions`):** Inspect ML traffic/ETA model accuracy and prediction logs.
- **Reports (`/dashboard/reports`):** Generate and export trip, incident, and fleet utilization reports.
- **Users & RBAC (`/dashboard/users`, `/dashboard/roles`):** Manage staff accounts, roles, and granular permissions.
- **Audit Logs (`/dashboard/audit`):** Review security and administrative audit trails.

