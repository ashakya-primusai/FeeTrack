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
import type { Lead, LeadStatus } from "./types";
import { getDb } from "./firebase";

const COLLECTION = "leads";

let cachedLeads: Lead[] = [];
let leadsReady = false;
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
  cachedLeads = [];
  leadsReady = false;
  readySubscribers.forEach((listener) => listener());
  notifySubscribers();
}

const VALID_STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "follow_up",
  "converted",
  "lost",
];

function docToLead(id: string, data: Record<string, unknown>): Lead {
  const status = VALID_STATUSES.includes(data.status as LeadStatus)
    ? (data.status as LeadStatus)
    : "new";

  return {
    id,
    businessId: String(data.businessId ?? ""),
    firstName: String(data.firstName ?? ""),
    lastName: String(data.lastName ?? ""),
    phone: String(data.phone ?? ""),
    email: data.email ? String(data.email) : undefined,
    source: data.source ? String(data.source) : undefined,
    status,
    notes: data.notes ? String(data.notes) : undefined,
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function sortLeads(leads: Lead[]): Lead[] {
  return [...leads].sort(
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
    cachedLeads = sortLeads(
      snapshot.docs.map((d) => docToLead(d.id, d.data())),
    );
    if (!leadsReady) {
      leadsReady = true;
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

export function subscribeLeadsReady(onReadyChange: () => void): () => void {
  if (leadsReady) onReadyChange();
  readySubscribers.add(onReadyChange);
  return () => readySubscribers.delete(onReadyChange);
}

export function isLeadsReady(): boolean {
  return leadsReady;
}

export function subscribeLeads(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  subscribers.add(onStoreChange);
  return () => subscribers.delete(onStoreChange);
}

export function getLeadsSnapshot(): Lead[] {
  return cachedLeads;
}

function leadForFirestore(lead: Lead): Record<string, unknown> {
  const data: Record<string, unknown> = {
    id: lead.id,
    businessId: lead.businessId,
    firstName: lead.firstName,
    lastName: lead.lastName,
    phone: lead.phone,
    status: lead.status,
    createdAt: lead.createdAt,
  };
  if (lead.email) data.email = lead.email;
  if (lead.source) data.source = lead.source;
  if (lead.notes) data.notes = lead.notes;
  return data;
}

export async function addLead(lead: Lead): Promise<void> {
  await setDoc(doc(getDb(), COLLECTION, lead.id), leadForFirestore(lead));
}

export async function updateLead(updated: Lead): Promise<void> {
  await setDoc(
    doc(getDb(), COLLECTION, updated.id),
    leadForFirestore(updated),
  );
}

export async function deleteLead(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, id));
}
