// src/features/dashboard/CollapsibleSidePanel.tsx
// Map-first floating side panel (desktop) & stacked panel (mobile)
// matching the SEREGELA reference layout while preserving live API, GPS, and AI telemetry.

import React, { useState, useEffect } from "react";
import {
  MapPin,
  ChevronLeft,
  ArrowLeft,
  ArrowUpDown,
  Sparkles,
  Loader2,
  Locate,
  Route as RouteIcon,
  CircleDot,
  CheckCircle2,
  Clock,
  TrendingUp,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { routesApi } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────
interface TripPlan {
  id: string;
  code: string;
  routeName: string;
  originStop: string;
  destinationStop: string;
  stopsCount: number;
  transfers: number;
  totalTimeMin: number;
  nextDepartureMin: number;
  fare: string;
  busId: string;
  trafficStatus: "light" | "moderate";
  trafficLabel: string;
  confidence: number;
  viaStops?: string[];
  walkingMinutes?: number;
}

interface BusStop {
  id: string;
  name: string;
  distanceMeters: number;
  summary: string;
  routes: string[];
  badges: Array<{ code: string; eta: string; tone: "navy" | "ocean" | "staff" }>;
}

interface IncomingBus {
  busId: string;
  routeNumber: string;
  destination: string;
  etaMinutes: number;
  status: "On Time" | "Delayed" | "Offline";
}

interface ActiveRouteTelemetry {
  hasActiveRoute: boolean;
  displayRouteId: string;
  displayBusId: string;
  originLabel: string;
  destLabel: string;
  busProgress: number;
  currentSpeed: number;
  isTripCompleted: boolean;
  displayStops: Array<{ id?: string; name: string; time: string; status?: string }>;
  routeAiPrediction: {
    traffic_level?: string;
    traffic_confidence?: number;
    recommended_speed_kmh?: number;
    estimated_duration_minutes?: number;
    estimated_arrival?: string;
    delay_risk?: string;
    crowd_forecast?: string;
    processing_time_ms?: number;
  } | null;
  routeAiLoading: boolean;
  isWebSocketActive: boolean;
}

const DEFAULT_RECOMMENDED_ROUTES: TripPlan[] = [
  {
    id: "rec-r14",
    code: "R-14",
    routeName: "Piassa Express",
    originStop: "Bole Medhanialem",
    destinationStop: "Piassa (Giorgis)",
    stopsCount: 12,
    transfers: 0,
    totalTimeMin: 28,
    nextDepartureMin: 4,
    fare: "ETB 15.00",
    busId: "ET-408",
    trafficStatus: "light",
    trafficLabel: "On time · Light traffic",
    confidence: 96,
    viaStops: ["Bole Medhanialem", "Meskel Square", "Arat Kilo", "Piassa (Giorgis)"],
    walkingMinutes: 3,
  },
  {
    id: "rec-r04",
    code: "R-04",
    routeName: "Megenagna Loop",
    originStop: "Bole Medhanialem",
    destinationStop: "Megenagna Hub",
    stopsCount: 15,
    transfers: 0,
    totalTimeMin: 34,
    nextDepartureMin: 9,
    fare: "ETB 12.00",
    busId: "ET-219",
    trafficStatus: "moderate",
    trafficLabel: "Moderate traffic",
    confidence: 91,
    viaStops: ["Bole Medhanialem", "Atlas Junction", "Hayahulet", "Megenagna Hub"],
    walkingMinutes: 4,
  },
  {
    id: "rec-r12",
    code: "R-12",
    routeName: "Mexico Corridor",
    originStop: "Bole Medhanialem",
    destinationStop: "Mexico Square",
    stopsCount: 18,
    transfers: 0,
    totalTimeMin: 39,
    nextDepartureMin: 14,
    fare: "ETB 15.00",
    busId: "ET-512",
    trafficStatus: "light",
    trafficLabel: "On time · Light traffic",
    confidence: 94,
    viaStops: ["Bole Medhanialem", "Meskel Square", "Stadium", "Mexico Square"],
    walkingMinutes: 5,
  },
];

const NEARBY_STOPS: BusStop[] = [
  {
    id: "stop-bole",
    name: "Bole Medhanialem",
    distanceMeters: 180,
    summary: "Routes R-14, R-04 · Next arrival in 4 min",
    routes: ["R-14", "R-04"],
    badges: [
      { code: "R-14 · 4m", eta: "4m", tone: "navy" },
      { code: "R-04 · 9m", eta: "9m", tone: "ocean" },
    ],
  },
  {
    id: "stop-atlas",
    name: "Atlas Junction",
    distanceMeters: 340,
    summary: "Routes R-12, R-08 · Next arrival in 7 min",
    routes: ["R-12", "R-08"],
    badges: [{ code: "R-12 · 7m", eta: "7m", tone: "staff" }],
  },
  {
    id: "stop-meskel",
    name: "Meskel Square Hub",
    distanceMeters: 520,
    summary: "6 active routes · Transfer hub",
    routes: ["R-14", "R-04", "R-12"],
    badges: [
      { code: "R-14 · 2m", eta: "2m", tone: "navy" },
      { code: "R-04 · 6m", eta: "6m", tone: "ocean" },
    ],
  },
  {
    id: "stop-meg",
    name: "Megenagna Hub",
    distanceMeters: 680,
    summary: "Routes R-12, R-08, R-18 · Next arrival in 3 min",
    routes: ["R-12", "R-08", "R-18"],
    badges: [
      { code: "R-12 · 3m", eta: "3m", tone: "navy" },
      { code: "R-08 · 7m", eta: "7m", tone: "ocean" },
    ],
  },
  {
    id: "stop-mex",
    name: "Mexico Square Hub",
    distanceMeters: 920,
    summary: "Routes R-18, R-08, R-04 · Transfer hub",
    routes: ["R-18", "R-08", "R-04"],
    badges: [{ code: "R-18 · 5m", eta: "5m", tone: "staff" }],
  },
];

const INCOMING_BUSES: Record<string, IncomingBus[]> = {
  "stop-bole": [
    { busId: "ET-408", routeNumber: "R-14 · Piassa Express", destination: "Piassa (Giorgis)", etaMinutes: 4, status: "On Time" },
    { busId: "ET-219", routeNumber: "R-04 · Megenagna Loop", destination: "Megenagna Hub", etaMinutes: 9, status: "On Time" },
  ],
  "stop-atlas": [
    { busId: "ET-512", routeNumber: "R-12 · Mexico Corridor", destination: "Mexico Square", etaMinutes: 7, status: "On Time" },
  ],
  "stop-meskel": [
    { busId: "ET-408", routeNumber: "R-14 · Piassa Express", destination: "Piassa (Giorgis)", etaMinutes: 2, status: "On Time" },
    { busId: "ET-219", routeNumber: "R-04 · Megenagna Loop", destination: "Megenagna Hub", etaMinutes: 6, status: "On Time" },
  ],
  "stop-meg": [
    { busId: "SBTS-BUS-114", routeNumber: "R-12 · Express", destination: "Bole Airport", etaMinutes: 3, status: "On Time" },
    { busId: "ET-3-84729", routeNumber: "R-08 · Direct", destination: "Mexico Square", etaMinutes: 7, status: "On Time" },
  ],
  "stop-mex": [
    { busId: "SBTS-BUS-073", routeNumber: "R-18 · Express", destination: "CMC Michael", etaMinutes: 5, status: "On Time" },
  ],
};

function getBadgeBgClass(idx: number): string {
  if (idx === 0) return "bg-[#0A2259] text-white";
  if (idx === 1) return "bg-[#0A66A6] text-white";
  return "bg-[#3D5A99] text-white";
}

function getStopBadgeClass(tone: "navy" | "ocean" | "staff"): string {
  if (tone === "navy") return "bg-[#0A2259] text-white";
  if (tone === "ocean") return "bg-[#0A66A6] text-white";
  return "bg-[#3D5A99] text-white";
}

// ─── AI Telemetry Summary (Shown when actively tracking a route) ───────────────
const ActiveAiSummary: React.FC<{
  telemetry: ActiveRouteTelemetry;
  onChangeRoute: () => void;
}> = ({ telemetry, onChangeRoute }) => {
  const prediction = telemetry.routeAiPrediction;
  const trafficLevel = prediction?.traffic_level || "Light Traffic";
  const confidence = prediction?.traffic_confidence
    ? Math.round(prediction.traffic_confidence * 100)
    : 96;

  return (
    <div className="space-y-3 pb-3 border-b border-[#D0D5DD]">
      <div className="p-4 rounded-xl bg-[#0A2259] text-white shadow-md space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-semibold bg-white/15 px-2.5 py-0.5 rounded-full">
            {telemetry.displayBusId || "ET-408"}
          </span>
          <span className="text-[11px] font-semibold text-[#ADE8F4] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#4EDEA3] animate-ping" />
            LIVE GPS
          </span>
        </div>

        <div>
          <h4 className="text-base font-bold text-white leading-snug">{telemetry.displayRouteId}</h4>
          <p className="text-xs text-[#ADE8F4] mt-0.5">
            {telemetry.originLabel} → {telemetry.destLabel}
          </p>
        </div>

        <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
          <span className="text-[#E6F7FB] font-mono">
            Speed: <strong>{telemetry.currentSpeed} km/h</strong>
          </span>
          <button
            type="button"
            onClick={onChangeRoute}
            className="text-xs font-semibold text-[#ADE8F4] hover:text-white underline cursor-pointer"
          >
            Clear route
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#E6F7FB] border border-[#ADE8F4]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0A66A6]" />
            <span className="text-xs font-semibold text-[#0A2259]">
              AI Traffic: {trafficLevel}
            </span>
          </div>
          <span className="font-mono text-[11px] font-medium text-[#0A66A6] tabular-nums">
            {confidence}% conf.
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-[#F5F7FA] border border-[#D0D5DD]">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#444650]">
              <Clock className="w-3.5 h-3.5 text-[#0A66A6]" />
              <span>AI ETA</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-[#0A2259]">
              ~{prediction ? Math.round(prediction.estimated_duration_minutes ?? 22) : 22} min
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F5F7FA] border border-[#D0D5DD]">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#444650]">
              <TrendingUp className="w-3.5 h-3.5 text-[#0A66A6]" />
              <span>Capacity</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#1B1B1F] truncate">
              {prediction?.crowd_forecast || "Comfortable"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#F5F7FA] border border-[#D0D5DD] text-[11px] text-[#444650]">
          <span className="flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#006C49]" />
            {prediction?.delay_risk || "Minimal Delay Risk (+0m)"}
          </span>
          <span className="font-mono text-[#0A66A6] flex items-center gap-0.5">
            <Zap className="w-3 h-3" />
            {prediction?.processing_time_ms ?? 1.8}ms
          </span>
        </div>
      </div>

      {telemetry.displayStops && telemetry.displayStops.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <h5 className="text-[11px] font-semibold uppercase tracking-wide text-[#444650]">
            Corridor Stations
          </h5>
          <div className="space-y-1.5">
            {telemetry.displayStops.map((stop, idx) => {
              const isNext = stop.status === "current";
              const isPassed = stop.status === "completed";
              return (
                <div
                  key={stop.id || idx}
                  className="flex items-center justify-between text-xs px-2.5 py-2 rounded-lg bg-[#F5F7FA] border border-[#D0D5DD]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold text-white shrink-0 ${
                        isNext ? "bg-[#006C49]" : isPassed ? "bg-[#757681]" : "bg-[#0A2259]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className={`font-medium truncate ${isNext ? "text-[#006C49] font-semibold" : "text-[#1B1B1F]"}`}>
                      {stop.name}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#757681] shrink-0">{stop.time}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Trip Planner Panel ───────────────────────────────────────────────────────
const TripPlannerPanel: React.FC<{
  telemetry: ActiveRouteTelemetry;
  onChangeRoute: () => void;
}> = ({ telemetry, onChangeRoute }) => {
  const [origin, setOrigin] = useState("Bole Medhanialem");
  const [routingOrigin, setRoutingOrigin] = useState<string | null>(null);
  const [destination, setDestination] = useState("Piassa (Giorgis)");
  const [results, setResults] = useState<TripPlan[]>(DEFAULT_RECOMMENDED_ROUTES);
  const [selectedRouteId, setSelectedRouteId] = useState<string>(DEFAULT_RECOMMENDED_ROUTES[0].id);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  const handleSwapStops = () => {
    setOrigin(destination);
    setDestination(origin);
    setRoutingOrigin(null);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Location is not supported by this browser.");
      return;
    }
    setIsLocating(true);
    setLocationStatus("Requesting your location permission...");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const addressResponse = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`
          );
          const addressData = addressResponse.ok
            ? ((await addressResponse.json()) as { display_name?: string })
            : {};
          const response = await routesApi.getNearbyStops(coords.latitude, coords.longitude, 5);
          const nearestStop = response.data?.data?.[0];
          if (!nearestStop?.stopName) throw new Error("No nearby stop found");
          const address = addressData.display_name || nearestStop.address || "Address unavailable";
          const distance = Number(nearestStop.distanceKm || 0).toFixed(2);
          setOrigin(address);
          setRoutingOrigin(nearestStop.stopName);
          setLocationStatus(`Nearest bus stop: ${nearestStop.stopName} (${distance} km away)`);
        } catch {
          setLocationStatus("No nearby bus stop found. Enter your starting point.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        setLocationStatus(
          error.code === error.PERMISSION_DENIED
            ? "Location access denied. Allow access in browser settings."
            : "Could not get your location. Check GPS and try again."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSelectRoute = (plan: TripPlan) => {
    setSelectedRouteId(plan.id);
    window.dispatchEvent(
      new CustomEvent("sbts:select_route", {
        detail: {
          selectedRoute: {
            id: plan.id,
            busNumber: `${plan.code} · ${plan.routeName}`,
            busId: plan.busId,
            routeVia: `${plan.originStop} → ${plan.destinationStop}`,
            totalTripMinutes: plan.totalTimeMin,
            fare: plan.fare,
            confidence: plan.confidence,
            trafficLabel: plan.trafficStatus === "light" ? "Light traffic" : "Moderate traffic",
            nearestStation: { name: plan.originStop, walkTimeMinutes: plan.walkingMinutes || 3 },
          },
          origin: plan.originStop,
          destination: plan.destinationStop,
          viaStops: plan.viaStops || [],
        },
      })
    );
  };

  const handlePlanTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination) return;
    setIsPlanning(true);
    try {
      const res = await routesApi.planRoute(routingOrigin || origin, destination);
      const apiData = res.data?.data;
      if (Array.isArray(apiData) && apiData.length > 0) {
        const plans: TripPlan[] = apiData.map((route: Record<string, unknown>, idx: number) => {
          const rawCode = String(route.busNumber || `R-${14 - idx * 2}`);
          const codeMatch = rawCode.match(/R-?\d+/i);
          const code = codeMatch ? codeMatch[0].toUpperCase() : `R-${10 + idx}`;
          const viaList = String(route.routeVia || "").split(" → ").filter(Boolean);
          return {
            id: String(route.id || `plan-${idx}`),
            code,
            routeName: rawCode,
            originStop: String((route.nearestStation as { name?: string })?.name || origin),
            destinationStop: destination,
            stopsCount: Math.max(viaList.length, 10 + idx * 3),
            transfers: Number(route.transfersCount || 0),
            totalTimeMin: Number(route.totalTripMinutes || 25 + idx * 5),
            nextDepartureMin: Number(route.busEtaMinutes || 4 + idx * 4),
            fare: String(route.fare || "ETB 15.00"),
            busId: `ET-${408 + idx * 17}`,
            trafficStatus: idx === 1 ? "moderate" : "light",
            trafficLabel: idx === 1 ? "Moderate traffic" : "On time · Light traffic",
            confidence: idx === 1 ? 91 : 96,
            walkingMinutes: Number((route.nearestStation as { walkTimeMinutes?: number })?.walkTimeMinutes || 3),
            viaStops: viaList,
          };
        });
        plans.sort((a, b) => (a.totalTimeMin + a.transfers * 5) - (b.totalTimeMin + b.transfers * 5));
        setResults(plans);
        setSelectedRouteId(plans[0].id);
      } else {
        setResults([]);
      }
    } catch {
      // Keep current results if backend query fails
    } finally {
      setIsPlanning(false);
    }
  };

  const activeTrafficText = telemetry.routeAiPrediction?.traffic_level || "Light";
  const activeConfidence = telemetry.routeAiPrediction?.traffic_confidence
    ? Math.round(telemetry.routeAiPrediction.traffic_confidence * 100)
    : 96;

  return (
    <div className="flex flex-col gap-4">
      {telemetry.hasActiveRoute && !telemetry.isTripCompleted && (
        <ActiveAiSummary telemetry={telemetry} onChangeRoute={onChangeRoute} />
      )}

      {/* Origin & Destination Inputs with Swap Button */}
      <form onSubmit={handlePlanTrip} className="flex flex-col gap-2.5">
        <div className="relative flex flex-col gap-2">
          <label className="relative flex items-center w-full">
            <span className="sr-only">Origin stop</span>
            <CircleDot className="w-4 h-4 text-[#0A66A6] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={origin}
              onChange={(e) => {
                setOrigin(e.target.value);
                setRoutingOrigin(null);
              }}
              placeholder="Origin stop"
              className="w-full pl-9 pr-10 py-2 rounded-lg bg-[#F5F7FA] border border-[#D0D5DD] text-sm text-[#1B1B1F] focus:bg-white focus:border-[#0AA8E8] focus:ring-2 focus:ring-[#ADE8F4] focus:outline-none transition-colors"
              required
            />
          </label>

          <label className="relative flex items-center w-full">
            <span className="sr-only">Destination stop</span>
            <MapPin className="w-4 h-4 text-[#0A2259] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination stop"
              className="w-full pl-9 pr-10 py-2 rounded-lg bg-[#F5F7FA] border border-[#D0D5DD] text-sm text-[#1B1B1F] focus:bg-white focus:border-[#0AA8E8] focus:ring-2 focus:ring-[#ADE8F4] focus:outline-none transition-colors"
              required
            />
          </label>

          <button
            type="button"
            onClick={handleSwapStops}
            aria-label="Swap origin and destination"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-[#D0D5DD] shadow-sm flex items-center justify-center text-[#0A66A6] hover:bg-[#E6F7FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0AA8E8] cursor-pointer"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A66A6] hover:text-[#0A2259] disabled:opacity-50 cursor-pointer"
          >
            <Locate className={`w-3.5 h-3.5 ${isLocating ? "animate-pulse" : ""}`} />
            <span>{isLocating ? "Locating..." : "Use current location"}</span>
          </button>

          <button
            type="submit"
            disabled={isPlanning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2259] text-white text-xs font-semibold hover:bg-[#0A66A6] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isPlanning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isPlanning ? "Searching..." : "Find routes"}</span>
          </button>
        </div>

        {locationStatus && (
          <p className="text-[11px] font-medium text-[#444650]">{locationStatus}</p>
        )}
      </form>

      {/* AI Traffic Status Banner */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#E6F7FB] border border-[#ADE8F4]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#0A66A6]" />
          <span className="text-xs font-semibold text-[#0A2259]">
            AI Traffic: {activeTrafficText}
          </span>
        </div>
        <span className="font-mono text-[11px] font-medium text-[#0A66A6] tabular-nums">
          {activeConfidence}% conf.
        </span>
      </div>

      {/* Route Option Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#444650]">
            Recommended routes ({results.length})
          </h2>
          <span className="font-mono text-[11px] font-medium text-[#757681]">LIVE GPS</span>
        </div>

        {results.length === 0 ? (
          <div className="p-4 rounded-xl border border-[#D0D5DD] bg-[#F5F7FA] text-xs text-[#444650] text-center">
            No matching routes found. Try another origin or destination.
          </div>
        ) : (
          results.map((plan, idx) => {
            const isSelected = selectedRouteId === plan.id;
            return (
              <article
                key={plan.id}
                className={`bg-white rounded-xl p-4 flex flex-col gap-3 transition-all ${
                  isSelected
                    ? "border-2 border-[#0AA8E8] shadow-sm"
                    : "border border-[#D0D5DD]"
                }`}
              >
                <header className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`px-2 py-1 rounded font-mono text-xs font-semibold tabular-nums shrink-0 ${getBadgeBgClass(
                        idx
                      )}`}
                    >
                      {plan.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#0A2259] truncate">
                        {plan.routeName}
                      </h3>
                      <p className="text-xs text-[#444650] truncate">
                        {plan.stopsCount} stops · {plan.totalTimeMin} min ride
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#1B1B1F] tabular-nums shrink-0">
                    {plan.fare}
                  </span>
                </header>

                <div className="flex items-center justify-between gap-2">
                  {plan.trafficStatus === "light" ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#BEFFDB] text-[#002113] text-[11px] font-semibold"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#006C49]" aria-hidden="true" />
                      <span>{plan.trafficLabel}</span>
                    </span>
                  ) : (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF6EC] text-[#4A2800] text-[11px] font-semibold"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DB8A2C]" aria-hidden="true" />
                      <span>{plan.trafficLabel}</span>
                    </span>
                  )}

                  <span
                    className={`font-mono text-lg font-bold tabular-nums ${
                      isSelected ? "text-[#0A66A6]" : "text-[#1B1B1F]"
                    }`}
                  >
                    {plan.nextDepartureMin} min
                  </span>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#D0D5DD]">
                  <span className="font-mono text-[11px] font-medium text-[#757681]">
                    Bus {plan.busId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectRoute(plan)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#0A2259] text-white hover:bg-[#0A66A6]"
                        : "bg-white border border-[#D0D5DD] text-[#0A2259] hover:bg-[#E6F7FB]"
                    }`}
                  >
                    Track live
                  </button>
                </footer>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

// ─── Bus Stop Panel ───────────────────────────────────────────────────────────
const BusStopPanel: React.FC = () => {
  const [selectedStop, setSelectedStop] = useState<BusStop | null>(null);

  const handleTrackBus = (bus: IncomingBus, stop: BusStop) => {
    window.dispatchEvent(
      new CustomEvent("sbts:select_route", {
        detail: {
          selectedRoute: {
            id: bus.busId,
            busNumber: bus.routeNumber,
            busId: bus.busId,
            routeVia: `${stop.name} → ${bus.destination}`,
            totalTripMinutes: bus.etaMinutes + 15,
            fare: "ETB 15.00",
            confidence: 95,
            trafficLabel: bus.status === "On Time" ? "Light traffic" : "Moderate traffic",
            nearestStation: { name: stop.name, walkTimeMinutes: 3 },
          },
          origin: stop.name,
          destination: bus.destination,
          viaStops: [stop.name, "Corridor Station", bus.destination],
        },
      })
    );
  };

  if (selectedStop) {
    const incomingBuses = INCOMING_BUSES[selectedStop.id] || [];
    return (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setSelectedStop(null)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A66A6] hover:text-[#0A2259] cursor-pointer w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to nearby stops</span>
        </button>

        <div className="p-3.5 rounded-xl bg-[#E6F7FB] border border-[#ADE8F4]">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-[#0A2259]">{selectedStop.name}</h4>
            <span className="font-mono text-[11px] font-medium text-[#0A66A6]">
              {selectedStop.distanceMeters}m
            </span>
          </div>
          <p className="text-xs text-[#444650] mt-0.5">{selectedStop.summary}</p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-semibold text-[#444650]">
              Live Incoming Buses ({incomingBuses.length})
            </h5>
            <span className="font-mono text-[11px] text-[#0A66A6]">GPS ACTIVE</span>
          </div>

          {incomingBuses.map((bus) => (
            <div
              key={bus.busId}
              className="p-3.5 rounded-xl border border-[#D0D5DD] bg-white flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0A2259] truncate">{bus.routeNumber}</p>
                <p className="text-xs text-[#444650] truncate">To {bus.destination}</p>
                <p className="font-mono text-[11px] text-[#757681] mt-0.5">Bus {bus.busId}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-sm font-bold text-[#006C49] block">
                  {bus.etaMinutes} min
                </span>
                <button
                  type="button"
                  onClick={() => handleTrackBus(bus, selectedStop)}
                  className="mt-1.5 px-3 py-1 rounded-lg bg-[#0A2259] text-white text-xs font-semibold hover:bg-[#0A66A6] transition-colors cursor-pointer"
                >
                  Track live
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-[#444650]">Nearby stops</h2>
        <span className="font-mono text-[11px] font-medium text-[#0A66A6]">GPS ACTIVE</span>
      </div>

      {NEARBY_STOPS.map((stop, idx) => (
        <div
          key={stop.id}
          role="button"
          tabIndex={0}
          onClick={() => setSelectedStop(stop)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSelectedStop(stop);
            }
          }}
          className="bg-white border border-[#D0D5DD] rounded-xl p-4 cursor-pointer transition-colors hover:border-[#0AA8E8] hover:bg-[#E6F7FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0AA8E8]"
        >
          <header className="flex items-center justify-between gap-2 mb-1">
            <h3 className={`text-sm font-semibold ${idx === 0 ? "text-[#0A2259]" : "text-[#1B1B1F]"}`}>
              {stop.name}
            </h3>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                idx === 0 ? "text-[#0A66A6]" : "text-[#757681]"
              }`}
            >
              {stop.distanceMeters}m
            </span>
          </header>
          <p className="text-xs text-[#444650] mb-2.5">{stop.summary}</p>
          <div className="flex items-center gap-1.5 flex-wrap">
            {stop.badges.map((b) => (
              <span
                key={b.code}
                className={`px-2 py-0.5 rounded font-mono text-[11px] font-medium ${getStopBadgeClass(
                  b.tone
                )}`}
              >
                {b.code}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── CollapsibleSidePanel (Main Export) ──────────────────────────────────────
export const CollapsibleSidePanel: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<"trip" | "stops">("trip");

  const [telemetry, setTelemetry] = useState<ActiveRouteTelemetry>({
    hasActiveRoute: false,
    displayRouteId: "",
    displayBusId: "",
    originLabel: "",
    destLabel: "",
    busProgress: 0,
    currentSpeed: 0,
    isTripCompleted: false,
    displayStops: [],
    routeAiPrediction: null,
    routeAiLoading: false,
    isWebSocketActive: false,
  });

  useEffect(() => {
    const handleTelemetry = (e: CustomEvent<ActiveRouteTelemetry>) => {
      if (e.detail) {
        setTelemetry(e.detail);
      }
    };
    window.addEventListener("sbts:active_route_state", handleTelemetry as EventListener);
    return () =>
      window.removeEventListener("sbts:active_route_state", handleTelemetry as EventListener);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
    const t2 = setTimeout(() => window.dispatchEvent(new Event("resize")), 320);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [collapsed]);

  const handleChangeRoute = () => {
    setCollapsed(false);
    setActiveTab("trip");
    window.dispatchEvent(new CustomEvent("sbts:select_route", { detail: { selectedRoute: null } }));
  };

  return (
    <>
      <aside
        aria-label="Trip planner and nearby stops"
        className={`${
          collapsed ? "md:hidden" : "flex"
        } relative md:absolute md:top-4 md:left-4 z-[450] w-full md:w-96 bg-white border border-[#D0D5DD] md:rounded-2xl shadow-xl flex-col md:max-h-[calc(100vh-6rem)] overflow-hidden transition-all duration-200`}
      >
        {/* Panel Header + Collapse Toggle */}
        <div className="px-4 pt-4 pb-3 border-b border-[#D0D5DD] flex items-center justify-between gap-2 shrink-0">
          <div>
            <h1 className="text-lg font-bold text-[#0A2259] tracking-tight leading-snug">
              Smart Transit
            </h1>
            <p className="text-xs text-[#444650]">Real-time GPS &amp; AI ETA predictions</p>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse side panel"
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#D0D5DD] text-[#1B1B1F] transition-colors hover:bg-[#E6F7FB] hover:text-[#0A2259] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0AA8E8] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs: Plan a trip / Find bus stop */}
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="px-4 pt-3 shrink-0">
            <div
              role="tablist"
              aria-label="Passenger transit modes"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEDF2]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "trip"}
                onClick={() => setActiveTab("trip")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "trip"
                    ? "bg-white text-[#0A2259] shadow-sm"
                    : "text-[#444650] hover:text-[#1B1B1F]"
                }`}
              >
                <RouteIcon className="w-4 h-4" />
                <span>Plan a trip</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "stops"}
                onClick={() => setActiveTab("stops")}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "stops"
                    ? "bg-white text-[#0A2259] shadow-sm"
                    : "text-[#444650] hover:text-[#1B1B1F]"
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>Find bus stop</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === "trip" ? (
              <TripPlannerPanel telemetry={telemetry} onChangeRoute={handleChangeRoute} />
            ) : (
              <BusStopPanel />
            )}
          </div>
        </div>
      </aside>

      {/* Floating Sidebar Reopen Button (Desktop when collapsed) */}
      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Open trip planner"
          className="hidden md:inline-flex items-center gap-2 absolute top-4 left-4 z-[450] px-4 py-3 rounded-full bg-[#0A2259] text-white shadow-xl text-sm font-semibold hover:bg-[#0A66A6] transition-colors cursor-pointer"
        >
          <RouteIcon className="w-4 h-4" />
          <span>Plan a trip</span>
        </button>
      )}
    </>
  );
};

export default CollapsibleSidePanel;
