"use client";

import { useEffect, useState } from "react";
import { getSession } from "./auth";
import { fetchSuperAdminSession } from "./superadmin-auth.client";
import { subscribeAuthState } from "./owner-auth";

export function useAuthReady(): boolean {
  const [superAdminReady, setSuperAdminReady] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void fetchSuperAdminSession().then((authenticated) => {
      if (cancelled) return;
      setIsSuperAdmin(authenticated);
      setSuperAdminReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!superAdminReady || isSuperAdmin) return;
    return subscribeAuthState(() => setFirebaseReady(true));
  }, [superAdminReady, isSuperAdmin]);

  if (!superAdminReady) return false;
  if (isSuperAdmin) return true;
  return firebaseReady;
}

export function useAuthRedirectPath(): string | null {
  const ready = useAuthReady();
  const [superAdminPath, setSuperAdminPath] = useState<string | null>(null);
  const [checkedSuperAdmin, setCheckedSuperAdmin] = useState(false);

  useEffect(() => {
    if (!ready) return;

    void fetchSuperAdminSession().then((authenticated) => {
      setSuperAdminPath(authenticated ? "/admin" : null);
      setCheckedSuperAdmin(true);
    });
  }, [ready]);

  if (!ready || !checkedSuperAdmin) return null;
  if (superAdminPath) return superAdminPath;

  const session = getSession();
  if (session?.role === "owner") return "/dashboard";
  return "/login";
}
