"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Pencil } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { BusinessLogo } from "@/components/BusinessLogo";
import { EditProfileModal } from "@/components/EditProfileModal";
import { Toast, type ToastItem } from "@/components/ui/Toast";
import { getOwnerSession } from "@/lib/auth";
import { getBusinessLogoUrl } from "@/lib/business-logos";
import { useOwnerBusiness } from "@/lib/business-profile-store";
import { signOutOwner } from "@/lib/owner-auth";

const ALL_NAV_ITEMS = [
  { href: "/dashboard", label: "Clients", feature: "clients" as const },
  { href: "/dashboard/leads", label: "Leads", feature: "leads" as const },
];

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const session = getOwnerSession();
  const business = useOwnerBusiness();
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const gymName = business?.name ?? session?.businessName ?? "My gym";
  const logoUrl = session?.email
    ? getBusinessLogoUrl(session.email)
    : undefined;

  const navItems = ALL_NAV_ITEMS.filter((item) => {
    if (!business) return true;
    if (item.feature === "clients") return business.clientsEnabled;
    return business.leadsEnabled;
  });

  async function handleSignOut() {
    await signOutOwner();
    router.replace("/login");
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#1a1a2e] text-white safe-top">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left hover:bg-white/10"
          >
            <BusinessLogo name={gymName} logoUrl={logoUrl} size="md" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold leading-tight">
                {gymName}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-gray-300">
                <Pencil className="h-3 w-3 shrink-0" />
                Edit profile
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm text-gray-200 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>

        {navItems.length > 0 && (
          <nav className="flex gap-1 border-t border-white/10 px-4 pb-2 pt-1">
            {navItems.map(({ href, label }) => {
            const isActive =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive
                    ? "bg-white/15 text-white"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
              >
                {label}
              </Link>
            );
            })}
          </nav>
        )}
      </header>

      <EditProfileModal
        business={business}
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        onSaved={(updated) => {
          setToasts((prev) => [
            ...prev,
            { id: crypto.randomUUID(), message: `${updated.name} profile saved.` },
          ]);
        }}
      />

      <Toast
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}
