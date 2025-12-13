import { supabase } from "./supabase";
import { Bounds, Place } from "./types";

/**
 * Check if we have cached data for a bounding box (within 30 days)
 */
export async function checkCache(bounds: Bounds): Promise<Place[] | null> {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Fetch places within the bounds that were updated recently
    const { data: places, error: placesError } = await supabase
      .from("places")
      .select("*")
      .gte("lat", bounds.southwest.lat)
      .lte("lat", bounds.northeast.lat)
      .gte("lng", bounds.southwest.lng)
      .lte("lng", bounds.northeast.lng)
      .gte("last_updated", thirtyDaysAgo.toISOString());

    if (placesError) {
      console.error("Error fetching cached places:", placesError);
      return null;
    }

    // If we have at least 10 places in cache, consider it a cache hit
    // (This is a simple heuristic - could be improved with PostGIS intersection)
    if (!places || places.length < 10) {
      return null; // Not enough cached data
    }

    // Transform database records to Place format
    return places.map((p: any) => ({
      id: p.place_id,
      place_id: p.place_id,
      displayName: p.name,
      location: {
        latitude: p.lat,
        longitude: p.lng,
      },
      rating: p.rating,
      userRatingCount: p.user_ratings_total,
      primaryType: p.primary_type,
    }));
  } catch (error) {
    console.error("Cache check error:", error);
    return null;
  }
}

/**
 * Save places to cache
 */
export async function saveToCache(places: Place[], bounds: Bounds): Promise<void> {
  try {
    // Upsert places
    const placesToInsert = places.map((place) => ({
      place_id: place.place_id,
      name: place.displayName,
      lat: place.location.latitude,
      lng: place.location.longitude,
      rating: place.rating || null,
      user_ratings_total: place.userRatingCount || null,
      primary_type: place.primaryType || null,
      last_updated: new Date().toISOString(),
    }));

    const { error: placesError } = await supabase
      .from("places")
      .upsert(placesToInsert, { onConflict: "place_id" });

    if (placesError) {
      console.error("Error saving places to cache:", placesError);
      return;
    }

    // Record scan in history (using PostGIS polygon)
    // Note: This requires PostGIS extension to be enabled in Supabase
    try {
      const polygon = `SRID=4326;POLYGON((
        ${bounds.southwest.lng} ${bounds.southwest.lat},
        ${bounds.northeast.lng} ${bounds.southwest.lat},
        ${bounds.northeast.lng} ${bounds.northeast.lat},
        ${bounds.southwest.lng} ${bounds.northeast.lat},
        ${bounds.southwest.lng} ${bounds.southwest.lat}
      ))`;

      const { error: historyError } = await supabase
        .from("scan_history")
        .insert({
          search_box_geom: polygon,
          scanned_at: new Date().toISOString(),
        });

      if (historyError) {
        console.error("Error saving scan history:", historyError);
        // Don't fail the whole operation if history save fails
      }
    } catch (error) {
      console.error("Error creating scan history polygon:", error);
      // Continue even if history recording fails
    }
  } catch (error) {
    console.error("Error saving to cache:", error);
  }
}

