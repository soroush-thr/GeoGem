"use client";

import { useState, useCallback } from "react";
import { APIProvider, Map, useMap } from "@vis.gl/react-google-maps";
import DrawingManager from "./DrawingManager";
import PlaceMarkers from "./PlaceMarkers";
import { usePlaces } from "@/context/PlacesContext";
import { Bounds } from "@/lib/types";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

function MapContent() {
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { setIsLoading, setRawResults } = usePlaces();
  const map = useMap();

  const handleBoundsComplete = useCallback(
    async (newBounds: Bounds) => {
      setBounds(newBounds);
      setIsLoading(true);

      try {
        const response = await fetch("/api/scan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ bounds: newBounds }),
        });

        if (!response.ok) {
          const error = await response.json();
          alert(error.error || "Failed to scan area");
          return;
        }

        const data = await response.json();
        setRawResults(data.places);
      } catch (error) {
        console.error("Scan error:", error);
        alert("Failed to scan area. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [setIsLoading, setRawResults]
  );

  return (
    <div className="relative h-full w-full">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={() => setIsDrawing(!isDrawing)}
          className={`px-4 py-2 rounded-md shadow-lg ${
            isDrawing
              ? "bg-red-500 text-white"
              : "bg-white text-gray-800 hover:bg-gray-100"
          }`}
        >
          {isDrawing ? "Cancel Drawing" : "Draw Area"}
        </button>
      </div>

      {isDrawing && (
        <DrawingManager
          onBoundsComplete={handleBoundsComplete}
          onCancel={() => setIsDrawing(false)}
        />
      )}

      <PlaceMarkers />
    </div>
  );
}

export default function MapContainer() {
  if (!API_KEY) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Google Maps API Key Required</h2>
          <p className="text-gray-600">
            Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your .env.local file
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={API_KEY}
      libraries={["drawing"]}
    >
      <Map
        defaultCenter={{ lat: 35.6892, lng: 51.3890 }} // Default to Tehran
        defaultZoom={12}
        mapId="geogem-map"
        fullscreenControl={true}
        streetViewControl={false}
        mapTypeControl={true}
      >
        <MapContent />
      </Map>
    </APIProvider>
  );
}

