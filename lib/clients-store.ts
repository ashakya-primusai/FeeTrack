import { useEffect, useSyncExternalStore } from "react";
import type { Client } from "./types";
import { getOwnerSession } from "./auth";
import {
  getClientsSnapshot,
  isClientsReady,
  setActiveBusinessId,
  subscribeClients,
  subscribeClientsReady,
} from "./clients-db";

function subscribe(onStoreChange: () => void) {
  return subscribeClients(onStoreChange);
}

function getSnapshot(): Client[] {
  return getClientsSnapshot();
}

function getServerSnapshot(): Client[] {
  return [];
}

export function useClients(): Client[] {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveBusinessId(businessId);
    return () => setActiveBusinessId(null);
  }, [businessId]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useClientsReady(): boolean {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActiveBusinessId(businessId);
  }, [businessId]);

  const ready = useSyncExternalStore(
    subscribeClientsReady,
    isClientsReady,
    () => false,
  );

  return Boolean(businessId && ready);
}
