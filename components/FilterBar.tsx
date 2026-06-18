"use client";

import { MessageCircle, Phone, Plus } from "lucide-react";
import type { FilterType } from "@/lib/types";
import { Button } from "./ui/Button";

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unpaid", label: "Unpaid" },
  { key: "paid", label: "Paid" },
  { key: "overdue", label: "Overdue" },
];

interface FilterBarProps {
  search: string;
  filter: FilterType;
  overdueCount: number;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: FilterType) => void;
  onAddClick: () => void;
  onMsgOverdueClick: () => void;
}

export function FilterBar({
  search,
  filter,
  overdueCount,
  onSearchChange,
  onFilterChange,
  onAddClick,
  onMsgOverdueClick,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="tel"
          inputMode="tel"
          placeholder="Search by phone"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-md border border-gray-200 py-3 pl-10 pr-3 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => onFilterChange(key)}
              className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                filter === key
                  ? "bg-[#1a1a2e] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {overdueCount > 0 && (
            <Button
              variant="secondary"
              onClick={onMsgOverdueClick}
              className="shrink-0 border-green-200 text-green-800 hover:bg-green-50"
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Msg overdue ({overdueCount})
              </span>
            </Button>
          )}
          <Button onClick={onAddClick} className="shrink-0">
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add client
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
