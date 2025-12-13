# Project Plan: GeoGem
**The High-Fidelity Map Scanner for Hidden Local Gems**

## 1. Executive Summary
**GeoGem** is a specialized geospatial intelligence tool designed to overcome the "Top 60" limitation of standard Google Maps searches. By utilizing a smart grid-scanning algorithm, GeoGem divides a user-selected area into micro-zones, executes parallel API requests, and aggregates the results. This allows users to filter thousands of local businesses (starting with Cafes & Restaurants) by strict metrics like "Minimum 4.8 Stars" AND "Minimum 1,000 Reviews"—queries that are impossible on the native Google Maps app.

***

## 2. Technical Architecture & Stack
This stack is chosen to maximize the "Free Tier" potential while aligning with your preferred technologies.

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router)** | React framework for UI, map rendering, and state management. |
| **Styling** | **Tailwind CSS** | Rapid UI development for the filter sidebar and map overlays. |
| **Maps SDK** | **Google Maps JS API** | The visual layer (rendering the map, markers, and drawing tools). |
| **Data Source** | **Google Places API (New)** | The data layer. Specifically the `searchNearby` (New) endpoint which allows field masking. |
| **Backend/API** | **Next.js API Routes** | Serverless functions to handle the "Grid Logic" and hide API keys. |
| **Database** | **Supabase (PostgreSQL)** | Caching scan results to prevent re-fetching the same area (Cost Optimization). |
| **Deployment** | **Vercel** | Seamless hosting for Next.js with zero configuration. |

***

## 3. The "Gridder" Algorithm (Core Logic)
To bypass the 60-result limit, GeoGem does not search the whole area at once. It uses a "Divide and Conquer" approach.

1.  **Input:** User draws a Rectangle (Bounding Box) on the map.
2.  **Calculation:**
    *   Calculate the diagonal distance of the box in kilometers.
    *   **Constraint:** The `searchNearby` radius is best kept at ~500m to ensure high density without hitting the 60-limit cap per request.
3.  **Subdivision:**
    *   The backend divides the Bounding Box into a matrix of `N x M` circles.
    *   Example: A 2km x 2km box is divided into ~16 smaller search circles (radius 250m-500m).
4.  **Execution:**
    *   The system fires parallel requests for all center points.
    *   **De-duplication:** Since circles overlap, the system uses a `Set` (based on `place_id`) to remove duplicates before showing results to the user.

***

## 4. MVP Development Phases

### Phase 0: Foundation & API Setup
*   **Goal:** Secure access and set up the repository.
*   **Tasks:**
    1.  Initialize Next.js project with TypeScript & Tailwind.
    2.  Set up Google Cloud Project "GeoGem".
    3.  Enable **Maps JavaScript API** (restrict to your domain).
    4.  Enable **Places API (New)** (restrict to IP addresses of your Vercel backend).
    5.  Set up Supabase project and connect environment variables (`NEXT_PUBLIC_SUPABASE_URL`, etc.).

### Phase 1: The Visual Layer
*   **Goal:** A user can see the map and draw a box.
*   **Tasks:**
    1.  Implement `@vis.gl/react-google-maps` or standard Google Maps loader.
    2.  Add the `drawing` library to the map.
    3.  Create a "Draw Mode" button that allows the user to drag a rectangle over an area (e.g., a neighborhood in Tehran).
    4.  Capture the bounds (`NorthEast`, `SouthWest` coordinates) into the React state.

### Phase 2: The Engine (Grid Logic)
*   **Goal:** Convert the box into API calls.
*   **Tasks:**
    1.  Create a utility function `generateGrid(bounds, radius)` that returns an array of `{ lat, lng }` center points.
    2.  **Visual Debugging:** Temporarily render circles on the map to visualize the grid (ensure they cover the whole rectangle).
    3.  Build the Next.js API route `/api/scan`:
        *   Accepts `bounds`.
        *   Generates grid points.
        *   Calls Google Places API for each point (using `Promise.all` for speed).
        *   **Crucial:** Use **Field Masking**. Request ONLY: `id`, `displayName`, `location`, `rating`, `userRatingCount`, `primaryType`. (Reduces data transfer and latency).[1][2]

### Phase 3: The Filter & Display
*   **Goal:** User sees the "Hidden Gems."
*   **Tasks:**
    1.  **Frontend State:** Create a Context or Store to hold the `rawResults` (e.g., 500 unfiltered businesses).
    2.  **Sidebar UI:** Add sliders:
        *   Rating: 0.0 - 5.0 (Step 0.1)
        *   Review Count: 0 - 5000 (Logarithmic scale helps here).
    3.  **Real-time Filtering:** As user moves the slider, filter the `rawResults` array and update the Map Markers instantly.
    4.  **Marker Coloring:**
        *   Green: Rating > 4.5
        *   Yellow: Rating 4.0 - 4.5
        *   Red: Rating < 4.0

### Phase 4: Persistence & Cost Control (Supabase)
*   **Goal:** Don't pay for the same data twice.
*   **Tasks:**
    1.  **Schema:** Create a table `scans` and `places`.
    2.  **Logic:** When a user requests a scan:
        *   Check Supabase: "Do we have fresh data (less than 30 days old) for this approximate Lat/Lng grid?"
        *   **If Yes:** Fetch from DB (Free).
        *   **If No:** Call Google API -> Save to DB -> Return to user.
    *   **Note:** Google's Terms of Service generally allow caching content for performance (usually up to 30 days for standard attributes), but *never* cache the Map Tiles themselves, only the Place data.[3]

***

## 5. Data Model (Supabase Schema)

```sql
-- Table to store unique places found
create table places (
  place_id text primary key, -- Google Place ID
  name text not null,
  lat float not null,
  lng float not null,
  rating float,
  user_ratings_total int,
  primary_type text,
  last_updated timestamp with time zone default now()
);

-- Table to track where we have already scanned
create table scan_history (
  id uuid default gen_random_uuid() primary key,
  search_box_geom geometry(Polygon, 4326), -- Requires PostGIS extension
  scanned_at timestamp with time zone default now()
);
```

***

## 6. Cost Management Strategy (The "Free" Plan)
Google gives **$200/month credit**. Here is how GeoGem stays within it:

1.  **Field Masking:** Only request the "Basic" data SKU fields (Name, Location, Rating). Avoid "Atmosphere" fields if possible (though Rating might trigger a higher SKU, check current pricing tables carefully).
    *   *Correction:* Rating and User Rating Count are part of the **Basic** SKU in the *New* Places API, which is significantly cheaper or free up to higher limits compared to the old API.[4]
2.  **Grid Limits:** Hard-code a limit on the frontend. If a user draws a massive box (e.g., entire city of Tehran), reject it. "Area too large for Free Tier. Please zoom in." Max grid size: 25 calls per scan.
3.  **Daily Quotas:** Set a daily quota in Google Cloud Console (e.g., 500 requests/day) to ensure no surprise bills.

## 7. Future Expansion (Post-MVP)
1.  **Sentiment Analysis (Python):** Retrieve the top 5 text reviews for the "filtered" gems and use a simple Python script (via OpenAI API or local NLP) to generate a 3-word summary tag (e.g., "Cozy, Great Coffee, Noisy").
2.  **"Vibe" Search:** Allow users to search by "Quiet for Study" (requires analyzing reviews).
3.  **Export Data:** Allow users to download their filtered list as a CSV (Feature for "Pro" users).

## 8. Immediate Next Step
**Action:** Open your terminal and initialize the project.
```bash
npx create-next-app@latest geogem --typescript --tailwind --eslint
```

[1](https://developers.google.com/maps/documentation/places/web-service/nearby-search)
[2](https://developers.google.com/maps/billing-and-pricing/pricing)
[3](https://developers.google.com/maps/documentation/places/web-service/faq)
[4](https://mapsplatform.google.com/pricing/)
