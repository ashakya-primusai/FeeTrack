"use client";

import { useEffect, useState } from "react";
import { getSession, isSuperAdmin } from "./auth";
import { subscribeAuthState } from "./owner-auth";

export function useAuthReady(): boolean {
  const [firebaseReady, setFirebaseReady] = useState(false);

  useEffect(() => {
    if (isSuperAdmin()) return;
    return subscribeAuthState(() => setFirebaseReady(true));
  }, []);

  if (typeof window !== "undefined" && isSuperAdmin()) {
    return true;
  }

  return firebaseReady;
}

export function useAuthRedirectPath(): string | null {
  const ready = useAuthReady();
  if (!ready) return null;

  const session = getSession();
  if (session?.role === "superadmin") return "/admin";
  if (session?.role === "owner") return "/dashboard";
  return "/login";
}
