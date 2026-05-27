export type UserRole = "superadmin" | "owner";

export type Session =
  | { role: "superadmin" }
  | {
      role: "owner";
      businessId: string;
      businessName: string;
      email: string;
    };

const SESSION_KEY = "feetrack_session";

const SUPER_ADMIN = {
  username: "anurag",
  password: "anurag@devil",
};

export function loginSuperAdmin(username: string, password: string): boolean {
  if (
    username.trim().toLowerCase() === SUPER_ADMIN.username &&
    password === SUPER_ADMIN.password
  ) {
    setSession({ role: "superadmin" });
    return true;
  }
  return false;
}

export function setSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function isSuperAdmin(): boolean {
  return getSession()?.role === "superadmin";
}

export function isOwner(): boolean {
  return getSession()?.role === "owner";
}

export function getOwnerSession(): Extract<Session, { role: "owner" }> | null {
  const session = getSession();
  if (session?.role === "owner") return session;
  return null;
}

export function isAuthenticated(): boolean {
  return isSuperAdmin() || isOwner();
}

/** @deprecated use clearSession + firebase signOut */
export function logout(): void {
  clearSession();
}
