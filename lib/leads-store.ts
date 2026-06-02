import { useEffect, useSyncExternalStore } from "react";
import type { Lead } from "./types";
import { getOwnerSession } from "./auth";
import {
  getLeadsSnapshot,
  isLeadsReady,
  setActiveBusinessId,
  subscribeLeads,
  subscribeLeadsReady,
} from "./leads-db";

function subscribe(onStoreChange: () => void) {
  return subscribeLeads(onStoreChange);
}

function getSnapshot(): Lead[] {
  return getLeadsSnapshot();
}

function getServerSnapshot(): Lead[] {
  return [];
}

export function useLeads(): Lead[] {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveBusinessId(businessId);
    return () => setActiveBusinessId(null);
  }, [businessId]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useLeadsReady(): boolean {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveBusinessId(businessId);
  }, [businessId]);

  const ready = useSyncExternalStore(
    subscribeLeadsReady,
    isLeadsReady,
    () => false,
  );

  return Boolean(businessId && ready);
}
