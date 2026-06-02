"use client";

import { useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import type { LeadDateSort, LeadFilterType } from "@/lib/types";
import { LeadsFiltersModal } from "./LeadsFiltersModal";
import { Button } from "./ui/Button";

interface LeadsFilterBarProps {
  search: string;
  filter: LeadFilterType;
  dateFrom: string;
  dateTo: string;
  dateSort: LeadDateSort;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: LeadFilterType) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onDateSortChange: (sort: LeadDateSort) => void;
  onClearFilters: () => void;
  onAddClick: () => void;
}

function countActiveFilters(
  filter: LeadFilterType,
  dateFrom: string,
  dateTo: string,
  dateSort: LeadDateSort,
): number {
  let count = 0;
  if (filter !== "all") count++;
  if (dateFrom || dateTo) count++;
  if (dateSort !== "newest") count++;
  return count;
}

export function LeadsFilterBar({
  search,
  filter,
  dateFrom,
  dateTo,
  dateSort,
  onSearchChange,
  onFilterChange,
  onDateFromChange,
  onDateToChange,
  onDateSortChange,
  onClearFilters,
  onAddClick,
}: LeadsFilterBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeCount = countActiveFilters(filter, dateFrom, dateTo, dateSort);

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search by name or phone"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-md border border-gray-200 py-3 pl-10 pr-3 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => setFiltersOpen(true)}
            className="relative shrink-0"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1a1a2e] px-1.5 text-xs font-medium text-white">
                  {activeCount}
                </span>
              )}
            </span>
          </Button>

          <Button onClick={onAddClick} className="ml-auto shrink-0">
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add enquiry
            </span>
          </Button>
        </div>
      </div>

      <LeadsFiltersModal
        isOpen={filtersOpen}
        filter={filter}
        dateFrom={dateFrom}
        dateTo={dateTo}
        dateSort={dateSort}
        onClose={() => setFiltersOpen(false)}
        onFilterChange={onFilterChange}
        onDateFromChange={onDateFromChange}
        onDateToChange={onDateToChange}
        onDateSortChange={onDateSortChange}
        onClearAll={onClearFilters}
      />
    </>
  );
}
