import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  clearSession,
  getOwnerSession,
  isSuperAdmin,
  setSession,
} from "./auth";
import { getBusinessByEmail } from "./businesses-db";
import { getFirebaseAuth } from "./firebase";

export async function signOutFirebase(): Promise<void> {
  try {
    await signOut(getFirebaseAuth());
  } catch {
    // No-op if already signed out
  }
}

export async function signInOwner(
  email: string,
  password: string,
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const business = await getBusinessByEmail(normalizedEmail);

  if (!business) {
    throw new Error("No business account found for this email.");
  }

  await signInWithEmailAndPassword(
    getFirebaseAuth(),
    normalizedEmail,
    password,
  );

  setSession({
    role: "owner",
    businessId: business.id,
    businessName: business.name,
    email: business.email,
  });
}

export async function signOutOwner(): Promise<void> {
  await signOutFirebase();
  clearSession();
}

export async function restoreOwnerSession(user: User): Promise<boolean> {
  if (isSuperAdmin()) return false;

  const email = user.email?.toLowerCase();
  if (!email) return false;

  const business = await getBusinessByEmail(email);
  if (!business) {
    await signOutFirebase();
    clearSession();
    return false;
  }

  setSession({
    role: "owner",
    businessId: business.id,
    businessName: business.name,
    email: business.email,
  });
  return true;
}

export function subscribeAuthState(
  onChange: (ready: boolean) => void,
): () => void {
  return onAuthStateChanged(getFirebaseAuth(), async (user) => {
    if (isSuperAdmin()) {
      onChange(true);
      return;
    }

    if (!user) {
      if (getOwnerSession()) clearSession();
      onChange(true);
      return;
    }

    const existing = getOwnerSession();
    if (existing && existing.email === user.email?.toLowerCase()) {
      onChange(true);
      return;
    }

    await restoreOwnerSession(user);
    onChange(true);
  });
}
