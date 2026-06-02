"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminTopbar } from "@/components/AdminTopbar";
import { useSuperAdminSession } from "@/lib/use-superadmin-session";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { status, isSuperAdmin } = useSuperAdminSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading" || !isSuperAdmin) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50">
      <AdminTopbar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
