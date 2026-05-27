import { useSyncExternalStore } from "react";
import type { Business } from "./types";
import {
  getBusinessesSnapshot,
  isBusinessesReady,
  subscribeBusinesses,
  subscribeBusinessesReady,
} from "./businesses-db";

export function useBusinesses(): Business[] {
  return useSyncExternalStore(
    subscribeBusinesses,
    getBusinessesSnapshot,
    () => [],
  );
}

export function useBusinessesReady(): boolean {
  return useSyncExternalStore(
    subscribeBusinessesReady,
    isBusinessesReady,
    () => false,
  );
}
