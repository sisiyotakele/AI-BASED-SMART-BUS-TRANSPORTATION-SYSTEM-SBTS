// src/pages/DashboardPage.tsx
// Google Maps–style single-page experience:
//   • Full-screen LiveMapView always visible
//   • Desktop: collapsible left sidebar with Plan a Trip + Find Bus Stop
//   • Mobile:  floating action buttons + bottom sheet
import React from "react";
import { PassengerLayout } from "../layouts/PassengerLayout";
import { LiveMapView } from "../features/trip-tracking/LiveMapView";
import { CollapsibleSidePanel } from "../features/dashboard/CollapsibleSidePanel";

export const DashboardPage: React.FC = () => {
  return (
    <PassengerLayout mapMode>
      {/*
        Map-first viewport:
        • Desktop: full-bleed LiveMapView with floating collapsible left side panel
        • Mobile: compact top map viewport + stacked trip planner / stop finder panel
      */}
      <div className="relative flex-1 w-full h-full min-w-0 min-h-0 flex flex-col md:block bg-[#F5F7FA] overflow-y-auto md:overflow-hidden pb-16 md:pb-0">
        <div className="relative h-80 md:h-auto md:absolute md:inset-0 overflow-hidden shrink-0">
          <LiveMapView />
        </div>

        <CollapsibleSidePanel />
      </div>
    </PassengerLayout>
  );
};

export default DashboardPage;