"use client";

import { usePlaces } from "@/context/PlacesContext";

export default function FilterSidebar() {
  const { filters, setFilters, filteredResults, rawResults, isLoading } = usePlaces();

  const handleRatingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      minRating: parseFloat(e.target.value),
    });
  };

  const handleReviewCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      minReviewCount: parseInt(e.target.value, 10),
    });
  };

  // Logarithmic scale for review count slider
  const logValue = (value: number, min: number, max: number) => {
    const minLog = Math.log(min || 1);
    const maxLog = Math.log(max);
    const valueLog = minLog + (maxLog - minLog) * (value / 100);
    return Math.exp(valueLog);
  };

  const linearValue = (logValue: number, min: number, max: number) => {
    const minLog = Math.log(min || 1);
    const maxLog = Math.log(max);
    const valueLog = Math.log(logValue);
    return ((valueLog - minLog) / (maxLog - minLog)) * 100;
  };

  const reviewCountDisplay = Math.round(
    logValue(
      (filters.minReviewCount / 5000) * 100,
      0,
      5000
    )
  );

  return (
    <div className="w-80 bg-white shadow-lg p-6 overflow-y-auto">
      <h1 className="text-2xl font-bold mb-2">GeoGem</h1>
      <p className="text-sm text-gray-600 mb-6">
        Find hidden local gems beyond Google Maps' limitations
      </p>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Minimum Rating
            </label>
            <span className="text-sm font-semibold text-gray-900">
              {filters.minRating.toFixed(1)} ⭐
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={filters.minRating}
            onChange={handleRatingChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0.0</span>
            <span>5.0</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Minimum Reviews
            </label>
            <span className="text-sm font-semibold text-gray-900">
              {filters.minReviewCount.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={linearValue(filters.minReviewCount, 0, 5000)}
            onChange={(e) => {
              const linear = parseInt(e.target.value, 10);
              const log = logValue(linear, 0, 5000);
              setFilters({
                ...filters,
                minReviewCount: Math.round(log),
              });
            }}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0</span>
            <span>5,000</span>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Results:</span>
              <span className="font-semibold">{rawResults.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Filtered Results:</span>
              <span className="font-semibold text-blue-600">
                {filteredResults.length}
              </span>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="pt-4">
            <div className="text-sm text-gray-600 animate-pulse">
              Scanning area...
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <div className="text-xs text-gray-500 space-y-1">
            <p>
              <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              Rating &gt; 4.5
            </p>
            <p>
              <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
              Rating 4.0 - 4.5
            </p>
            <p>
              <span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-2"></span>
              Rating &lt; 4.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

