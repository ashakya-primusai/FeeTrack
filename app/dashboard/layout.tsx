"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isOwner } from "@/lib/auth";
import { getOwnerHomePath } from "@/lib/business-features";
import { useOwnerBusiness, useOwnerBusinessReady } from "@/lib/business-profile-store";
import { useAuthReady } from "@/lib/use-auth-ready";
import { Topbar } from "@/components/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const authReady = useAuthReady();
  const businessReady = useOwnerBusinessReady();
  const business = useOwnerBusiness();

  useEffect(() => {
    if (!authReady) return;
    if (!isOwner()) {
      router.replace("/login");
    }
  }, [authReady, router]);

  useEffect(() => {
    if (!authReady || !businessReady || !business) return;

    const onClients = pathname === "/dashboard";
    const onLeads = pathname.startsWith("/dashboard/leads");

    if (onClients && !business.clientsEnabled) {
      router.replace(getOwnerHomePath(business));
      return;
    }

    if (onLeads && !business.leadsEnabled) {
      router.replace(getOwnerHomePath(business));
    }
  }, [authReady, businessReady, business, pathname, router]);

  if (!authReady || !isOwner()) {
    return null;
  }

  const noPagesEnabled =
    businessReady && business && !business.clientsEnabled && !business.leadsEnabled;

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50">
      <Topbar />
      <main className="flex-1 overflow-y-auto">
        {noPagesEnabled ? (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-gray-500">
            <div>
              <p className="font-medium text-gray-900">No pages enabled</p>
              <p className="mt-1 text-sm">
                Contact your administrator to enable Clients or Leads.
              </p>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
