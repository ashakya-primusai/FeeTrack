export type UserRole = "superadmin" | "owner";

export type OwnerSession = {
  role: "owner";
  businessId: string;
  businessName: string;
  businessLogoUrl?: string;
  email: string;
};

export type Session = OwnerSession;

const SESSION_KEY = "feetrack_session";

export function setSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (parsed.role !== "owner") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function isOwner(): boolean {
  return getSession()?.role === "owner";
}

export function getOwnerSession(): OwnerSession | null {
  const session = getSession();
  if (session?.role === "owner") return session;
  return null;
}

export function updateOwnerSessionProfile(updates: {
  businessName?: string;
  businessLogoUrl?: string | null;
}): void {
  const session = getOwnerSession();
  if (!session) return;

  const next: OwnerSession = { ...session };

  if (updates.businessName !== undefined) {
    next.businessName = updates.businessName;
  }

  if (updates.businessLogoUrl !== undefined) {
    if (updates.businessLogoUrl) {
      next.businessLogoUrl = updates.businessLogoUrl;
    } else {
      delete next.businessLogoUrl;
    }
  }

  setSession(next);
}

/** @deprecated use clearSession + firebase signOut */
export function logout(): void {
  clearSession();
}
