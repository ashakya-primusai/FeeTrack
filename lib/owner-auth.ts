import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  clearSession,
  getOwnerSession,
  setSession,
} from "./auth";
import { getBusinessLogoUrl } from "./business-logos";
import { getBusinessByEmail } from "./businesses-db";
import { getFirebaseAuth } from "./firebase";
import {
  fetchSuperAdminSession,
  logoutSuperAdmin,
} from "./superadmin-auth.client";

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

  await logoutSuperAdmin();

  setSession({
    role: "owner",
    businessId: business.id,
    businessName: business.name,
    businessLogoUrl: getBusinessLogoUrl(business.email),
    email: business.email,
  });
}

export async function signOutOwner(): Promise<void> {
  await signOutFirebase();
  clearSession();
}

export async function restoreOwnerSession(user: User): Promise<boolean> {
  if (await fetchSuperAdminSession()) return false;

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
    businessLogoUrl: getBusinessLogoUrl(business.email),
    email: business.email,
  });
  return true;
}

export function subscribeAuthState(
  onChange: (ready: boolean) => void,
): () => void {
  let unsubFirebase: (() => void) | undefined;
  let cancelled = false;

  void fetchSuperAdminSession().then((isAdmin) => {
    if (cancelled) return;

    if (isAdmin) {
      onChange(true);
      return;
    }

    unsubFirebase = onAuthStateChanged(getFirebaseAuth(), async (user) => {
      if (await fetchSuperAdminSession()) {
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
  });

  return () => {
    cancelled = true;
    unsubFirebase?.();
  };
}
