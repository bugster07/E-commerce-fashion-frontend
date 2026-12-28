
"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

export default function SearchFilter({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  filterValue = "All",
  onFilterChange,
  filterOptions = [],
  filterLabel = "Status",
  children,
  onReset,
}) {
  const hasActiveFilter = filterValue !== "All" || searchValue !== "";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </div>

        {filterOptions.length > 0 && (
          <div className="relative w-full sm:w-48">
            <SlidersHorizontal
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              aria-label={filterLabel}
              value={filterValue}
              onChange={(e) => onFilterChange?.(e.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm text-gray-700 outline-none focus:border-red-400"
            >
              {filterOptions.map((option) => {
                const value =
                  typeof option === "string" ? option : option.value;
                const label =
                  typeof option === "string" ? option : option.label;

                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {children}
      </div>

      {hasActiveFilter && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 sm:self-center"
        >
          <X size={14} />
          Clear Filters
        </button>
      )}
    </div>
  );
}
