export interface Bounds {
  northeast: {
    lat: number;
    lng: number;
  };
  southwest: {
    lat: number;
    lng: number;
  };
}

export interface Place {
  id: string;
  place_id: string;
  displayName: string;
  location: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  userRatingCount?: number;
  primaryType?: string;
}

export interface GridPoint {
  lat: number;
  lng: number;
}

export interface FilterState {
  minRating: number;
  minReviewCount: number;
}

