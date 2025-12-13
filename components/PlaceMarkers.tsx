"use client";

import { usePlaces } from "@/context/PlacesContext";
import { Marker } from "@vis.gl/react-google-maps";
import { useMemo } from "react";

export default function PlaceMarkers() {
  const { filteredResults } = usePlaces();

  const getMarkerIcon = (rating?: number): string => {
    // Create colored marker icons using SVG data URLs
    let color = "#9ca3af"; // Gray default
    if (rating) {
      if (rating > 4.5) color = "#10b981"; // Green
      else if (rating >= 4.0) color = "#fbbf24"; // Yellow
      else color = "#ef4444"; // Red
    }

    // Create a simple colored circle marker
    const svg = `
      <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="${color}" stroke="white" stroke-width="2"/>
      </svg>
    `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  const markers = useMemo(() => {
    return filteredResults.map((place) => ({
      id: place.place_id,
      position: {
        lat: place.location.latitude,
        lng: place.location.longitude,
      },
      title: `${place.displayName} - ${place.rating?.toFixed(1) || "N/A"} ⭐ (${place.userRatingCount || 0} reviews)`,
      icon: getMarkerIcon(place.rating),
    }));
  }, [filteredResults]);

  return (
    <>
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={marker.position}
          title={marker.title}
          icon={marker.icon}
        />
      ))}
    </>
  );
}

