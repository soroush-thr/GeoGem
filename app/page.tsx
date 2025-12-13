"use client";

import { PlacesProvider } from "@/context/PlacesContext";
import MapContainer from "@/components/MapContainer";
import FilterSidebar from "@/components/FilterSidebar";

export default function Home() {
  return (
    <PlacesProvider>
      <div className="flex h-screen w-screen">
        <FilterSidebar />
        <div className="flex-1">
          <MapContainer />
        </div>
      </div>
    </PlacesProvider>
  );
}

