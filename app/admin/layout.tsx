"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isSuperAdmin } from "@/lib/auth";
import { AdminTopbar } from "@/components/AdminTopbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const authed = isSuperAdmin();

  useEffect(() => {
    if (!authed) {
      router.replace("/login");
    }
  }, [authed, router]);

  if (!authed) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50">
      <AdminTopbar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
