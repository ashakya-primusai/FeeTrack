import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { Payment, PaymentKind } from "./types";
import { getDb } from "./firebase";

const COLLECTION = "payments";

let cachedPayments: Payment[] = [];
let paymentsReady = false;
let activeBusinessId: string | null = null;

const subscribers = new Set<() => void>();
const readySubscribers = new Set<() => void>();
let unsubscribeFirestore: Unsubscribe | null = null;

const VALID_KINDS: PaymentKind[] = ["initial", "renewal", "partial"];

function notifySubscribers(): void {
  subscribers.forEach((listener) => listener());
}

function resetListener(): void {
  unsubscribeFirestore?.();
  unsubscribeFirestore = null;
  cachedPayments = [];
  paymentsReady = false;
  readySubscribers.forEach((listener) => listener());
  notifySubscribers();
}

function docToPayment(id: string, data: Record<string, unknown>): Payment {
  const kind = VALID_KINDS.includes(data.kind as PaymentKind)
    ? (data.kind as PaymentKind)
    : "partial";

  return {
    id,
    businessId: String(data.businessId ?? ""),
    clientId: String(data.clientId ?? ""),
    amount: Number(data.amount ?? 0),
    monthsPaid: Number(data.monthsPaid ?? 0),
    monthlyFee: Number(data.monthlyFee ?? 0),
    updateMonthlyFee: Boolean(data.updateMonthlyFee),
    kind,
    paidAt: String(data.paidAt ?? new Date().toISOString()),
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function sortPayments(payments: Payment[]): Payment[] {
  return [...payments].sort(
    (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime(),
  );
}

function startFirestoreListener(businessId: string): void {
  resetListener();

  const q = query(
    collection(getDb(), COLLECTION),
    where("businessId", "==", businessId),
  );

  unsubscribeFirestore = onSnapshot(q, (snapshot) => {
    cachedPayments = sortPayments(
      snapshot.docs.map((d) => docToPayment(d.id, d.data())),
    );
    if (!paymentsReady) {
      paymentsReady = true;
      readySubscribers.forEach((listener) => listener());
    }
    notifySubscribers();
  });
}

export function setActivePaymentsBusinessId(
  businessId: string | null,
): void {
  if (activeBusinessId === businessId) return;
  activeBusinessId = businessId;

  if (!businessId) {
    resetListener();
    return;
  }

  if (typeof window !== "undefined") {
    startFirestoreListener(businessId);
  }
}

export function subscribePaymentsReady(onReadyChange: () => void): () => void {
  if (paymentsReady) onReadyChange();
  readySubscribers.add(onReadyChange);
  return () => readySubscribers.delete(onReadyChange);
}

export function isPaymentsReady(): boolean {
  return paymentsReady;
}

export function subscribePayments(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  subscribers.add(onStoreChange);
  return () => subscribers.delete(onStoreChange);
}

export function getPaymentsSnapshot(): Payment[] {
  return cachedPayments;
}

function paymentForFirestore(payment: Payment): Record<string, unknown> {
  return {
    id: payment.id,
    businessId: payment.businessId,
    clientId: payment.clientId,
    amount: payment.amount,
    monthsPaid: payment.monthsPaid,
    monthlyFee: payment.monthlyFee,
    updateMonthlyFee: payment.updateMonthlyFee,
    kind: payment.kind,
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
  };
}

export async function addPayment(payment: Payment): Promise<void> {
  await setDoc(
    doc(getDb(), COLLECTION, payment.id),
    paymentForFirestore(payment),
  );
}

export async function deletePaymentsForClient(clientId: string): Promise<void> {
  const snap = await getDocs(
    query(collection(getDb(), COLLECTION), where("clientId", "==", clientId)),
  );
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
}

export function buildPayment(input: {
  businessId: string;
  clientId: string;
  amount: number;
  monthsPaid: number;
  monthlyFee: number;
  updateMonthlyFee: boolean;
  kind: PaymentKind;
  paidAt?: string;
}): Payment {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    businessId: input.businessId,
    clientId: input.clientId,
    amount: input.amount,
    monthsPaid: input.monthsPaid,
    monthlyFee: input.monthlyFee,
    updateMonthlyFee: input.updateMonthlyFee,
    kind: input.kind,
    paidAt: input.paidAt ?? now,
    createdAt: now,
  };
}
