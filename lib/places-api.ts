import { GridPoint, Place } from "./types";

const GOOGLE_PLACES_API_BASE = "https://places.googleapis.com/v1/places:searchNearby";

/**
 * Search for places near a specific point using Google Places API (New)
 */
export async function searchNearby(
  point: GridPoint,
  radius: number = 500,
  apiKey: string
): Promise<Place[]> {
  const requestBody = {
    includedTypes: ["restaurant", "cafe"],
    maxResultCount: 60,
    locationRestriction: {
      circle: {
        center: {
          latitude: point.lat,
          longitude: point.lng,
        },
        radius: radius,
      },
    },
    // Field mask to request only needed fields (Basic SKU)
    fieldMask: "places.id,places.displayName,places.location,places.rating,places.userRatingCount,places.types",
  };

  const response = await fetch(GOOGLE_PLACES_API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": requestBody.fieldMask,
    },
    body: JSON.stringify({
      includedTypes: requestBody.includedTypes,
      maxResultCount: requestBody.maxResultCount,
      locationRestriction: requestBody.locationRestriction,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Places API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  // Transform API response to our Place format
  const places: Place[] = (data.places || []).map((place: any) => ({
    id: place.id || "",
    place_id: place.id || "",
    displayName: place.displayName?.text || "",
    location: {
      latitude: place.location?.latitude || 0,
      longitude: place.location?.longitude || 0,
    },
    rating: place.rating || undefined,
    userRatingCount: place.userRatingCount || undefined,
    primaryType: place.types?.[0] || undefined,
  }));

  return places;
}

