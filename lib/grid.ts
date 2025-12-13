import { Bounds, GridPoint } from "./types";

/**
 * Calculate the distance between two points in kilometers using Haversine formula
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Generate grid points for scanning a bounding box
 * @param bounds - The bounding box to scan
 * @param radius - Search radius in meters (default 500m)
 * @returns Array of center points for grid circles
 */
export function generateGrid(bounds: Bounds, radius: number = 500): GridPoint[] {
  const { northeast, southwest } = bounds;

  // Calculate diagonal distance in kilometers
  const diagonalKm = haversineDistance(
    southwest.lat,
    southwest.lng,
    northeast.lat,
    northeast.lng
  );

  // Convert radius from meters to kilometers
  const radiusKm = radius / 1000;

  // Calculate spacing between grid points (use 2 * radius to ensure overlap)
  // This ensures we cover the entire area without gaps
  const spacing = radiusKm * 1.5; // 1.5x radius for good overlap

  // Calculate number of grid points needed
  const latDiff = northeast.lat - southwest.lat;
  const lngDiff = northeast.lng - southwest.lng;

  // Calculate approximate number of points needed
  const latPoints = Math.ceil((latDiff * 111) / spacing); // 111 km per degree latitude
  const lngPoints = Math.ceil((lngDiff * 111 * Math.cos((northeast.lat * Math.PI) / 180)) / spacing);

  const gridPoints: GridPoint[] = [];

  // Generate grid points
  for (let i = 0; i <= latPoints; i++) {
    for (let j = 0; j <= lngPoints; j++) {
      const lat = southwest.lat + (latDiff * i) / latPoints;
      const lng = southwest.lng + (lngDiff * j) / lngPoints;

      gridPoints.push({ lat, lng });
    }
  }

  // Limit to max 25 points for free tier
  if (gridPoints.length > 25) {
    // Sample evenly from the grid
    const step = Math.ceil(gridPoints.length / 25);
    return gridPoints.filter((_, index) => index % step === 0).slice(0, 25);
  }

  return gridPoints;
}

/**
 * Validate that a bounding box is not too large
 */
export function validateBounds(bounds: Bounds): { valid: boolean; message?: string } {
  const { northeast, southwest } = bounds;

  // Calculate diagonal distance
  const diagonalKm = haversineDistance(
    southwest.lat,
    southwest.lng,
    northeast.lat,
    northeast.lng
  );

  // Estimate grid size with 500m radius
  const radiusKm = 0.5;
  const spacing = radiusKm * 1.5;
  const latDiff = northeast.lat - southwest.lat;
  const lngDiff = northeast.lng - southwest.lng;
  const latPoints = Math.ceil((latDiff * 111) / spacing);
  const lngPoints = Math.ceil((lngDiff * 111 * Math.cos((northeast.lat * Math.PI) / 180)) / spacing);
  const estimatedPoints = (latPoints + 1) * (lngPoints + 1);

  if (estimatedPoints > 25) {
    return {
      valid: false,
      message: "Area too large for Free Tier. Please zoom in to a smaller area.",
    };
  }

  return { valid: true };
}

