import type { LeadStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  LeadStatus,
  { label: string; className: string }
> = {
  new: { label: "New", className: "bg-blue-100 text-blue-800" },
  contacted: { label: "Contacted", className: "bg-purple-100 text-purple-800" },
  follow_up: { label: "Follow up", className: "bg-amber-100 text-amber-800" },
  converted: { label: "Converted", className: "bg-green-100 text-green-800" },
  lost: { label: "Lost", className: "bg-gray-100 text-gray-600" },
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const { label, className } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

export const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "follow_up", label: "Follow up" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
];
