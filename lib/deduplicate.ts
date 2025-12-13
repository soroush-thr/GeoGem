import { Place } from "./types";

/**
 * Remove duplicate places based on place_id
 */
export function deduplicatePlaces(places: Place[]): Place[] {
  const seen = new Set<string>();
  const unique: Place[] = [];

  for (const place of places) {
    if (!seen.has(place.place_id)) {
      seen.add(place.place_id);
      unique.push(place);
    }
  }

  return unique;
}

