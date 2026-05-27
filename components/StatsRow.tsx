import type { DerivedClient } from "@/lib/types";
import { formatINR } from "@/lib/utils";

interface StatsRowProps {
  clients: DerivedClient[];
}

export function StatsRow({ clients }: StatsRowProps) {
  const overdue = clients.filter((c) => c.status === "overdue").length;
  const paid = clients.filter((c) => c.status === "paid").length;
  const pendingAmount = clients.reduce((sum, c) => sum + c.feesDue, 0);

  const stats = [
    { label: "Total clients", value: String(clients.length), color: "" },
    {
      label: "Overdue",
      value: String(overdue),
      color: "text-red-600",
    },
    { label: "Paid", value: String(paid), color: "text-green-600" },
    {
      label: "Pending amount",
      value: formatINR(pendingAmount),
      color: "text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm sm:p-4"
        >
          <p className="text-xs text-gray-500 sm:text-sm">{stat.label}</p>
          <p
            className={`mt-1 text-lg font-semibold text-gray-900 sm:text-2xl ${stat.color}`}
          >
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
