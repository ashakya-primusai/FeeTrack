"use client";

import type { LeadDateSort, LeadFilterType } from "@/lib/types";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

const STATUS_FILTERS: { key: LeadFilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "follow_up", label: "Follow up" },
  { key: "converted", label: "Converted" },
  { key: "lost", label: "Lost" },
];

interface LeadsFiltersModalProps {
  isOpen: boolean;
  filter: LeadFilterType;
  dateFrom: string;
  dateTo: string;
  dateSort: LeadDateSort;
  onClose: () => void;
  onFilterChange: (filter: LeadFilterType) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onDateSortChange: (sort: LeadDateSort) => void;
  onClearAll: () => void;
}

export function LeadsFiltersModal({
  isOpen,
  filter,
  dateFrom,
  dateTo,
  dateSort,
  onClose,
  onFilterChange,
  onDateFromChange,
  onDateToChange,
  onDateSortChange,
  onClearAll,
}: LeadsFiltersModalProps) {
  const hasActiveFilters =
    filter !== "all" ||
    Boolean(dateFrom || dateTo) ||
    dateSort !== "newest";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filters">
      <div className="space-y-5">
        <section>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
            Status
          </p>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => onFilterChange(key)}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  filter === key
                    ? "bg-[#1a1a2e] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
            Date range
          </p>
          <div className="grid grid-cols-2 gap-3">
            <DateField
              label="From"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={onDateFromChange}
            />
            <DateField
              label="To"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={onDateToChange}
            />
          </div>
        </section>

        <section>
          <label className="block">
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Sort by date
            </span>
            <select
              value={dateSort}
              onChange={(e) =>
                onDateSortChange(e.target.value as LeadDateSort)
              }
              className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
        </section>

        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-between">
          <Button
            variant="ghost"
            onClick={onClearAll}
            disabled={!hasActiveFilters}
            className="text-gray-600"
          >
            Clear all
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  );
}

function DateField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-gray-500">{label}</span>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
      />
    </label>
  );
}
