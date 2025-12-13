import { NextRequest, NextResponse } from "next/server";
import { generateGrid, validateBounds } from "@/lib/grid";
import { searchNearby } from "@/lib/places-api";
import { deduplicatePlaces } from "@/lib/deduplicate";
import { checkCache, saveToCache } from "@/lib/cache";
import { Bounds } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bounds: Bounds = body.bounds;

    if (!bounds || !bounds.northeast || !bounds.southwest) {
      return NextResponse.json(
        { error: "Invalid bounds provided" },
        { status: 400 }
      );
    }

    // Validate bounds size
    const validation = validateBounds(bounds);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.message },
        { status: 400 }
      );
    }

    // Check cache first
    const cachedResults = await checkCache(bounds);
    if (cachedResults && cachedResults.length > 0) {
      return NextResponse.json({
        places: cachedResults,
        fromCache: true,
      });
    }

    // Get API key
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Google Places API key not configured" },
        { status: 500 }
      );
    }

    // Generate grid points
    const gridPoints = generateGrid(bounds, 500);

    // Make parallel API calls
    const searchPromises = gridPoints.map((point) =>
      searchNearby(point, 500, apiKey)
    );

    const results = await Promise.all(searchPromises);

    // Flatten and deduplicate
    const allPlaces = results.flat();
    const uniquePlaces = deduplicatePlaces(allPlaces);

    // Save to cache
    await saveToCache(uniquePlaces, bounds);

    return NextResponse.json({
      places: uniquePlaces,
      fromCache: false,
    });
  } catch (error) {
    console.error("Scan error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

