import type { Lead } from "@/lib/types";

interface LeadsStatsRowProps {
  leads: Lead[];
}

export function LeadsStatsRow({ leads }: LeadsStatsRowProps) {
  const newCount = leads.filter((l) => l.status === "new").length;
  const inProgress = leads.filter(
    (l) => l.status === "contacted" || l.status === "follow_up",
  ).length;
  const converted = leads.filter((l) => l.status === "converted").length;

  const stats = [
    { label: "Total enquiries", value: String(leads.length), color: "" },
    { label: "New", value: String(newCount), color: "text-blue-600" },
    {
      label: "In progress",
      value: String(inProgress),
      color: "text-amber-600",
    },
    {
      label: "Converted",
      value: String(converted),
      color: "text-green-600",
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
