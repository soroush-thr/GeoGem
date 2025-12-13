"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { Place, FilterState } from "@/lib/types";

interface PlacesContextType {
  rawResults: Place[];
  filteredResults: Place[];
  filters: FilterState;
  setRawResults: (results: Place[]) => void;
  setFilters: (filters: FilterState) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const PlacesContext = createContext<PlacesContextType | undefined>(undefined);

export function PlacesProvider({ children }: { children: ReactNode }) {
  const [rawResults, setRawResults] = useState<Place[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    minRating: 0,
    minReviewCount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Filter results based on current filters
  const filteredResults = rawResults.filter((place) => {
    const ratingMatch = (place.rating ?? 0) >= filters.minRating;
    const reviewCountMatch = (place.userRatingCount ?? 0) >= filters.minReviewCount;
    return ratingMatch && reviewCountMatch;
  });

  return (
    <PlacesContext.Provider
      value={{
        rawResults,
        filteredResults,
        filters,
        setRawResults,
        setFilters,
        isLoading,
        setIsLoading,
      }}
    >
      {children}
    </PlacesContext.Provider>
  );
}

export function usePlaces() {
  const context = useContext(PlacesContext);
  if (context === undefined) {
    throw new Error("usePlaces must be used within a PlacesProvider");
  }
  return context;
}

