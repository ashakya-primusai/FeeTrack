"use client";

interface FeatureTogglesProps {
  clientsEnabled: boolean;
  leadsEnabled: boolean;
  onClientsChange: (enabled: boolean) => void;
  onLeadsChange: (enabled: boolean) => void;
  disabled?: boolean;
}

export function FeatureToggles({
  clientsEnabled,
  leadsEnabled,
  onClientsChange,
  onLeadsChange,
  disabled = false,
}: FeatureTogglesProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        Enabled pages
      </p>
      <ToggleRow
        label="Clients"
        description="Fee tracking and client management"
        checked={clientsEnabled}
        disabled={disabled}
        onChange={onClientsChange}
      />
      <ToggleRow
        label="Leads"
        description="Enquiry and lead management"
        checked={leadsEnabled}
        disabled={disabled}
        onChange={onLeadsChange}
      />
      <p className="text-xs text-gray-400">
        At least one page must stay enabled.
      </p>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-gray-200 p-3">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 rounded border-gray-300 text-[#1a1a2e] focus:ring-[#1a1a2e]"
      />
    </label>
  );
}

export function FeatureBadges({
  clientsEnabled,
  leadsEnabled,
}: {
  clientsEnabled: boolean;
  leadsEnabled: boolean;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <FeatureBadge label="Clients" enabled={clientsEnabled} />
      <FeatureBadge label="Leads" enabled={leadsEnabled} />
    </div>
  );
}

function FeatureBadge({
  label,
  enabled,
}: {
  label: string;
  enabled: boolean;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        enabled
          ? "bg-green-100 text-green-800"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      {label}: {enabled ? "On" : "Off"}
    </span>
  );
}
