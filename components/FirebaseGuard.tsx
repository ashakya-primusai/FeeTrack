"use client";

import { isFirebaseConfigured, FIREBASE_ENV_KEYS } from "@/lib/firebase-config";

export function FirebaseGuard({ children }: { children: React.ReactNode }) {
  if (isFirebaseConfigured()) {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-6 pb-safe">
      <div className="w-full max-w-md rounded-lg border border-amber-200 bg-amber-50 p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-gray-900">
          Firebase not configured
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Add these environment variables in your Vercel project (Settings →
          Environment Variables), then <strong>Redeploy</strong>.
        </p>
        <ul className="mt-4 space-y-1 text-left font-mono text-xs text-gray-700">
          {FIREBASE_ENV_KEYS.map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-gray-500">
          Values are the same as in your local <code>.env.local</code> file.
          <code className="mt-1 block">NEXT_PUBLIC_*</code> vars must exist at
          build time.
        </p>
      </div>
    </main>
  );
}
