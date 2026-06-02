"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/auth";
import { signOutFirebase } from "@/lib/owner-auth";
import { useSuperAdminSession } from "@/lib/use-superadmin-session";

export function AdminTopbar() {
  const router = useRouter();
  const { signOut } = useSuperAdminSession();

  async function handleSignOut() {
    await signOutFirebase();
    clearSession();
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-40 bg-[#1a1a2e] text-white safe-top">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="min-w-0">
          <p className="text-lg font-semibold leading-tight">FeeTrack Admin</p>
          <p className="truncate text-xs text-gray-300">Super admin</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm text-gray-200 hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
