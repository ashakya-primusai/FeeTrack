import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import type { Business } from "./types";
import { normalizeBusinessFeatures } from "./business-features";
import { getDb, getSecondaryAuth } from "./firebase";

const COLLECTION = "businesses";

let cachedBusinesses: Business[] = [];
let businessesReady = false;
const subscribers = new Set<() => void>();
const readySubscribers = new Set<() => void>();
let unsubscribeFirestore: Unsubscribe | null = null;

function businessesCollection() {
  return collection(getDb(), COLLECTION);
}

function notifySubscribers(): void {
  subscribers.forEach((listener) => listener());
}

function docToBusiness(id: string, data: Record<string, unknown>): Business {
  const features = normalizeBusinessFeatures(data);
  return {
    id,
    name: String(data.name ?? ""),
    email: String(data.email ?? "").toLowerCase(),
    authUid: String(data.authUid ?? ""),
    clientsEnabled: features.clientsEnabled,
    leadsEnabled: features.leadsEnabled,
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function sortBusinesses(businesses: Business[]): Business[] {
  return [...businesses].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function startListener(): void {
  if (unsubscribeFirestore) return;

  unsubscribeFirestore = onSnapshot(businessesCollection(), (snapshot) => {
    cachedBusinesses = sortBusinesses(
      snapshot.docs.map((d) => docToBusiness(d.id, d.data())),
    );
    if (!businessesReady) {
      businessesReady = true;
      readySubscribers.forEach((listener) => listener());
    }
    notifySubscribers();
  });
}

export function subscribeBusinesses(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  startListener();
  subscribers.add(onStoreChange);
  return () => subscribers.delete(onStoreChange);
}

export function subscribeBusinessesReady(onReadyChange: () => void): () => void {
  if (businessesReady) onReadyChange();
  readySubscribers.add(onReadyChange);
  return () => readySubscribers.delete(onReadyChange);
}

export function isBusinessesReady(): boolean {
  return businessesReady;
}

export function getBusinessesSnapshot(): Business[] {
  return cachedBusinesses;
}

export async function getBusinessByEmail(
  email: string,
): Promise<Business | null> {
  const normalized = email.trim().toLowerCase();
  const snap = await getDocs(
    query(businessesCollection(), where("email", "==", normalized)),
  );
  if (snap.empty) return null;
  const d = snap.docs[0]!;
  return docToBusiness(d.id, d.data());
}

export async function getBusinessById(id: string): Promise<Business | null> {
  const snapshot = await getDoc(doc(getDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return docToBusiness(snapshot.id, snapshot.data());
}

function businessForFirestore(business: Business): Record<string, unknown> {
  return {
    id: business.id,
    name: business.name,
    email: business.email,
    authUid: business.authUid,
    clientsEnabled: business.clientsEnabled,
    leadsEnabled: business.leadsEnabled,
    createdAt: business.createdAt,
  };
}

export async function updateBusiness(business: Business): Promise<void> {
  await setDoc(
    doc(getDb(), COLLECTION, business.id),
    businessForFirestore(business),
  );
}

let cachedOwnerBusiness: Business | null = null;
let ownerBusinessReady = false;
let activeOwnerBusinessId: string | null = null;
const ownerBusinessSubscribers = new Set<() => void>();
const ownerBusinessReadySubscribers = new Set<() => void>();
let unsubscribeOwnerBusiness: Unsubscribe | null = null;

function notifyOwnerBusinessSubscribers(): void {
  ownerBusinessSubscribers.forEach((listener) => listener());
}

function resetOwnerBusinessListener(): void {
  unsubscribeOwnerBusiness?.();
  unsubscribeOwnerBusiness = null;
  cachedOwnerBusiness = null;
  ownerBusinessReady = false;
  ownerBusinessReadySubscribers.forEach((listener) => listener());
  notifyOwnerBusinessSubscribers();
}

function startOwnerBusinessListener(businessId: string): void {
  resetOwnerBusinessListener();

  unsubscribeOwnerBusiness = onSnapshot(
    doc(getDb(), COLLECTION, businessId),
    (snapshot) => {
      cachedOwnerBusiness = snapshot.exists()
        ? docToBusiness(snapshot.id, snapshot.data())
        : null;
      if (!ownerBusinessReady) {
        ownerBusinessReady = true;
        ownerBusinessReadySubscribers.forEach((listener) => listener());
      }
      notifyOwnerBusinessSubscribers();
    },
  );
}

export function setActiveOwnerBusinessId(businessId: string | null): void {
  if (activeOwnerBusinessId === businessId) return;
  activeOwnerBusinessId = businessId;

  if (!businessId) {
    resetOwnerBusinessListener();
    return;
  }

  if (typeof window !== "undefined") {
    startOwnerBusinessListener(businessId);
  }
}

export function subscribeOwnerBusiness(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  ownerBusinessSubscribers.add(onStoreChange);
  return () => ownerBusinessSubscribers.delete(onStoreChange);
}

export function subscribeOwnerBusinessReady(
  onReadyChange: () => void,
): () => void {
  if (ownerBusinessReady) onReadyChange();
  ownerBusinessReadySubscribers.add(onReadyChange);
  return () => ownerBusinessReadySubscribers.delete(onReadyChange);
}

export function isOwnerBusinessReady(): boolean {
  return ownerBusinessReady;
}

export function getOwnerBusinessSnapshot(): Business | null {
  return cachedOwnerBusiness;
}

export async function createBusiness(
  name: string,
  email: string,
  password: string,
  options?: Partial<Pick<Business, "clientsEnabled" | "leadsEnabled">>,
): Promise<Business> {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await getBusinessByEmail(normalizedEmail);
  if (existing) {
    throw new Error("A business with this email already exists.");
  }

  const secondaryAuth = getSecondaryAuth();
  const credential = await createUserWithEmailAndPassword(
    secondaryAuth,
    normalizedEmail,
    password,
  );
  await signOut(secondaryAuth);

  const business: Business = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    authUid: credential.user.uid,
    clientsEnabled: options?.clientsEnabled ?? true,
    leadsEnabled: options?.leadsEnabled ?? true,
    createdAt: new Date().toISOString(),
  };

  await setDoc(
    doc(getDb(), COLLECTION, business.id),
    businessForFirestore(business),
  );
  return business;
}
