"use client";

import { useEffect, useRef } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import { Bounds } from "@/lib/types";

interface DrawingManagerProps {
  onBoundsComplete: (bounds: Bounds) => void;
  onCancel: () => void;
}

export default function DrawingManager({
  onBoundsComplete,
  onCancel,
}: DrawingManagerProps) {
  const map = useMap();
  const rectangleRef = useRef<google.maps.Rectangle | null>(null);
  const drawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(null);

  useEffect(() => {
    if (!map) return;

    // Initialize drawing manager
    const drawingManager = new google.maps.drawing.DrawingManager({
      drawingMode: google.maps.drawing.OverlayType.RECTANGLE,
      drawingControl: false,
      rectangleOptions: {
        fillColor: "#4285F4",
        fillOpacity: 0.2,
        strokeWeight: 2,
        strokeColor: "#4285F4",
        clickable: false,
        editable: true,
        draggable: true,
      },
    });

    drawingManager.setMap(map);
    drawingManagerRef.current = drawingManager;

    // Listen for rectangle complete event
    const listener = google.maps.event.addListener(
      drawingManager,
      "rectanglecomplete",
      (rectangle: google.maps.Rectangle) => {
        rectangleRef.current = rectangle;

        const bounds = rectangle.getBounds();
        if (bounds) {
          const ne = bounds.getNorthEast();
          const sw = bounds.getSouthWest();

          onBoundsComplete({
            northeast: {
              lat: ne.lat(),
              lng: ne.lng(),
            },
            southwest: {
              lat: sw.lat(),
              lng: sw.lng(),
            },
          });
        }

        // Reset drawing mode
        drawingManager.setDrawingMode(null);
      }
    );

    // Cleanup
    return () => {
      google.maps.event.removeListener(listener);
      if (rectangleRef.current) {
        rectangleRef.current.setMap(null);
      }
      if (drawingManagerRef.current) {
        drawingManagerRef.current.setMap(null);
      }
    };
  }, [map, onBoundsComplete]);

  return null;
}

