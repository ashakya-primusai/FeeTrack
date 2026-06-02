import { useEffect, useSyncExternalStore } from "react";
import type { Business } from "./types";
import { getOwnerSession, updateOwnerSessionProfile } from "./auth";
import { getBusinessLogoUrl } from "./business-logos";
import {
  getOwnerBusinessSnapshot,
  isOwnerBusinessReady,
  setActiveOwnerBusinessId,
  subscribeOwnerBusiness,
  subscribeOwnerBusinessReady,
} from "./businesses-db";

function subscribe(onStoreChange: () => void) {
  return subscribeOwnerBusiness(onStoreChange);
}

function getSnapshot(): Business | null {
  return getOwnerBusinessSnapshot();
}

function getServerSnapshot(): Business | null {
  return null;
}

export function useOwnerBusiness(): Business | null {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveOwnerBusinessId(businessId);
    return () => setActiveOwnerBusinessId(null);
  }, [businessId]);

  const business = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (!business) return;
    updateOwnerSessionProfile({
      businessName: business.name,
      businessLogoUrl: getBusinessLogoUrl(business.email) ?? null,
    });
  }, [business?.id, business?.name, business?.email]);

  return business;
}

export function useOwnerBusinessReady(): boolean {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveOwnerBusinessId(businessId);
  }, [businessId]);

  const ready = useSyncExternalStore(
    subscribeOwnerBusinessReady,
    isOwnerBusinessReady,
    () => false,
  );

  return Boolean(businessId && ready);
}
