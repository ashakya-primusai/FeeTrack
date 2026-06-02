"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchSuperAdminSession,
  logoutSuperAdmin,
} from "./superadmin-auth.client";

type SuperAdminSessionState = "loading" | "authenticated" | "unauthenticated";

export function useSuperAdminSession(): {
  status: SuperAdminSessionState;
  isSuperAdmin: boolean;
  refresh: () => Promise<boolean>;
  signOut: () => Promise<void>;
} {
  const [status, setStatus] = useState<SuperAdminSessionState>("loading");

  const refresh = useCallback(async () => {
    const authenticated = await fetchSuperAdminSession();
    setStatus(authenticated ? "authenticated" : "unauthenticated");
    return authenticated;
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await logoutSuperAdmin();
    setStatus("unauthenticated");
  }, []);

  return {
    status,
    isSuperAdmin: status === "authenticated",
    refresh,
    signOut,
  };
}
