-- Enable PostGIS extension for geometry support
CREATE EXTENSION IF NOT EXISTS postgis;

-- Table to store unique places found
CREATE TABLE places (
  place_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  lat FLOAT NOT NULL,
  lng FLOAT NOT NULL,
  rating FLOAT,
  user_ratings_total INT,
  primary_type TEXT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to track where we have already scanned
CREATE TABLE scan_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  search_box_geom GEOMETRY(Polygon, 4326),
  scanned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on scan_history for faster spatial queries
CREATE INDEX idx_scan_history_geom ON scan_history USING GIST (search_box_geom);

-- Create index on places for faster location queries
CREATE INDEX idx_places_location ON places (lat, lng);

-- Create index on last_updated for cache expiration checks
CREATE INDEX idx_places_last_updated ON places (last_updated);

