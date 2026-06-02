"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { clearSession, getSession } from "@/lib/auth";
import { signInOwner, signOutFirebase } from "@/lib/owner-auth";
import {
  fetchSuperAdminSession,
  loginSuperAdmin,
} from "@/lib/superadmin-auth.client";
import { useAuthReady } from "@/lib/use-auth-ready";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const authReady = useAuthReady();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady) return;

    void fetchSuperAdminSession().then((isSuperAdmin) => {
      if (isSuperAdmin) {
        router.replace("/admin");
        return;
      }

      const session = getSession();
      if (session?.role === "owner") {
        router.replace("/dashboard");
      }
    });
  }, [authReady, router]);

  async function handleSignIn() {
    setError("");
    setLoading(true);

    try {
      const loggedInAsSuperAdmin = await loginSuperAdmin(
        identifier.trim(),
        password,
      );

      if (loggedInAsSuperAdmin) {
        clearSession();
        await signOutFirebase();
        router.push("/admin");
        return;
      }

      clearSession();
      await signInOwner(identifier.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password.",
      );
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 pb-safe">
      <div className="relative w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {loading && (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-lg bg-white/90"
            aria-live="polite"
            aria-busy="true"
          >
            <Loader2 className="h-8 w-8 animate-spin text-[#1a1a2e]" />
            <p className="text-sm font-medium text-gray-700">Signing in…</p>
          </div>
        )}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">FeeTrack</h1>
          <p className="mt-1 text-sm text-gray-500">
            Sign in as super admin or business owner
          </p>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm text-gray-500">
              Username or email
            </span>
            <input
              type="text"
              autoComplete="username"
              value={identifier}
              disabled={loading}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError("");
              }}
              className="w-full rounded-md border border-gray-200 px-3 py-3 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gray-500">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              disabled={loading}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              className="w-full rounded-md border border-gray-200 px-3 py-3 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
            />
          </label>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <Button fullWidth onClick={handleSignIn} disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in…
              </span>
            ) : (
              "Sign in"
            )}
          </Button>
        </div>
      </div>
    </main>
  );
}
