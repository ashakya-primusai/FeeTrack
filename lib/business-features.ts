import type { Business } from "./types";

export interface BusinessFeatureOptions {
  clientsEnabled: boolean;
  leadsEnabled: boolean;
}

export function normalizeBusinessFeatures(
  data: Record<string, unknown>,
): BusinessFeatureOptions {
  return {
    clientsEnabled: data.clientsEnabled !== false,
    leadsEnabled: data.leadsEnabled !== false,
  };
}

export function validateBusinessFeatures(
  features: BusinessFeatureOptions,
): string | null {
  if (!features.clientsEnabled && !features.leadsEnabled) {
    return "Enable at least one of Clients or Leads.";
  }
  return null;
}

export function getOwnerHomePath(business: Business): string {
  if (business.clientsEnabled) return "/dashboard";
  if (business.leadsEnabled) return "/dashboard/leads";
  return "/dashboard";
}
