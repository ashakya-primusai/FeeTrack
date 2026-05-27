import type { ClientStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  ClientStatus,
  { label: string; className: string }
> = {
  overdue: { label: "Overdue", className: "bg-red-100 text-red-800" },
  due_soon: { label: "Due soon", className: "bg-amber-100 text-amber-800" },
  paid: { label: "Active", className: "bg-green-100 text-green-800" },
  upcoming: { label: "Upcoming", className: "bg-blue-100 text-blue-800" },
};

export function Badge({ status }: { status: ClientStatus }) {
  const { label, className } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
