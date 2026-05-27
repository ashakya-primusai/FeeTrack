import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { Client } from "./types";
import { getDb } from "./firebase";

const COLLECTION = "clients";

let cachedClients: Client[] = [];
let clientsReady = false;
let activeBusinessId: string | null = null;

const subscribers = new Set<() => void>();
const readySubscribers = new Set<() => void>();
let unsubscribeFirestore: Unsubscribe | null = null;

function notifySubscribers(): void {
  subscribers.forEach((listener) => listener());
}

function resetListener(): void {
  unsubscribeFirestore?.();
  unsubscribeFirestore = null;
  cachedClients = [];
  clientsReady = false;
  readySubscribers.forEach((listener) => listener());
  notifySubscribers();
}

function docToClient(id: string, data: Record<string, unknown>): Client {
  return {
    id,
    businessId: String(data.businessId ?? ""),
    firstName: String(data.firstName ?? ""),
    lastName: String(data.lastName ?? ""),
    phone: String(data.phone ?? ""),
    email: data.email ? String(data.email) : undefined,
    monthlyFee: Number(data.monthlyFee ?? 0),
    subscriptionMonths: Number(data.subscriptionMonths ?? 1),
    amountPaid: Number(data.amountPaid ?? 0),
    startDate: String(data.startDate ?? ""),
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function sortClients(clients: Client[]): Client[] {
  return [...clients].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function startFirestoreListener(businessId: string): void {
  resetListener();

  const q = query(
    collection(getDb(), COLLECTION),
    where("businessId", "==", businessId),
  );

  unsubscribeFirestore = onSnapshot(q, (snapshot) => {
    cachedClients = sortClients(
      snapshot.docs.map((d) => docToClient(d.id, d.data())),
    );
    if (!clientsReady) {
      clientsReady = true;
      readySubscribers.forEach((listener) => listener());
    }
    notifySubscribers();
  });
}

export function setActiveBusinessId(businessId: string | null): void {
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

export function subscribeClientsReady(onReadyChange: () => void): () => void {
  if (clientsReady) onReadyChange();
  readySubscribers.add(onReadyChange);
  return () => readySubscribers.delete(onReadyChange);
}

export function isClientsReady(): boolean {
  return clientsReady;
}

export function subscribeClients(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  subscribers.add(onStoreChange);
  return () => subscribers.delete(onStoreChange);
}

export function getClientsSnapshot(): Client[] {
  return cachedClients;
}

/** Firestore rejects undefined field values */
function clientForFirestore(client: Client): Record<string, unknown> {
  const data: Record<string, unknown> = {
    id: client.id,
    businessId: client.businessId,
    firstName: client.firstName,
    lastName: client.lastName,
    phone: client.phone,
    monthlyFee: client.monthlyFee,
    subscriptionMonths: client.subscriptionMonths,
    amountPaid: client.amountPaid,
    startDate: client.startDate,
    createdAt: client.createdAt,
  };
  if (client.email) {
    data.email = client.email;
  }
  return data;
}

export async function addClient(client: Client): Promise<void> {
  await setDoc(doc(getDb(), COLLECTION, client.id), clientForFirestore(client));
}

export async function updateClient(updated: Client): Promise<void> {
  await setDoc(
    doc(getDb(), COLLECTION, updated.id),
    clientForFirestore(updated),
  );
}

export async function deleteClient(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, id));
}
