import {
  collection,
  doc,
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
  return {
    id,
    name: String(data.name ?? ""),
    email: String(data.email ?? "").toLowerCase(),
    authUid: String(data.authUid ?? ""),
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

export async function createBusiness(
  name: string,
  email: string,
  password: string,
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
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(getDb(), COLLECTION, business.id), business);
  return business;
}
