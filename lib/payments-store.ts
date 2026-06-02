import { useEffect, useSyncExternalStore } from "react";
import type { Payment } from "./types";
import { getOwnerSession } from "./auth";
import {
  getPaymentsSnapshot,
  isPaymentsReady,
  setActivePaymentsBusinessId,
  subscribePayments,
  subscribePaymentsReady,
} from "./payments-db";

function subscribe(onStoreChange: () => void) {
  return subscribePayments(onStoreChange);
}

function getSnapshot(): Payment[] {
  return getPaymentsSnapshot();
}

function getServerSnapshot(): Payment[] {
  return [];
}

export function usePayments(): Payment[] {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActivePaymentsBusinessId(businessId);
    return () => setActivePaymentsBusinessId(null);
  }, [businessId]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function usePaymentsReady(): boolean {
  const businessId = getOwnerSession()?.businessId ?? null;

  useEffect(() => {
    setActivePaymentsBusinessId(businessId);
  }, [businessId]);

  const ready = useSyncExternalStore(
    subscribePaymentsReady,
    isPaymentsReady,
    () => false,
  );

  return Boolean(businessId && ready);
}

export function getPaymentsForClient(
  payments: Payment[],
  clientId: string,
): Payment[] {
  return payments
    .filter((payment) => payment.clientId === clientId)
    .sort(
      (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime(),
    );
}
