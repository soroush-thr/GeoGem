/// <reference types="@types/google.maps" />

declare namespace google.maps {
  namespace drawing {
    enum OverlayType {
      CIRCLE = "circle",
      MARKER = "marker",
      POLYGON = "polygon",
      POLYLINE = "polyline",
      RECTANGLE = "rectangle",
    }

    interface DrawingManagerOptions {
      drawingMode?: OverlayType | null;
      drawingControl?: boolean;
      rectangleOptions?: RectangleOptions;
    }

    class DrawingManager {
      constructor(options: DrawingManagerOptions);
      setMap(map: Map | null): void;
      setDrawingMode(overlayType: OverlayType | null): void;
    }
  }
}

