"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isOwner } from "@/lib/auth";
import { useAuthReady } from "@/lib/use-auth-ready";
import { Topbar } from "@/components/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const authReady = useAuthReady();

  useEffect(() => {
    if (!authReady) return;
    if (!isOwner()) {
      router.replace("/login");
    }
  }, [authReady, router]);

  if (!authReady || !isOwner()) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50">
      <Topbar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
