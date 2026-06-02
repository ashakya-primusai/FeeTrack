"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { AddBusinessModal } from "@/components/AddBusinessModal";
import { EditBusinessModal } from "@/components/EditBusinessModal";
import { FeatureBadges } from "@/components/FeatureToggles";
import { Toast, type ToastItem } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { useBusinesses, useBusinessesReady } from "@/lib/businesses-store";
import type { Business } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function AdminPage() {
  const businesses = useBusinesses();
  const ready = useBusinessesReady();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editBusiness, setEditBusiness] = useState<Business | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  function showToast(message: string) {
    setToasts((prev) => [...prev, { id: crypto.randomUUID(), message }]);
  }

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-gray-500">
        Loading businesses…
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 p-4 pb-safe">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Businesses</h1>
            <p className="text-sm text-gray-500">
              Create accounts and control Clients / Leads access
            </p>
          </div>
          <Button onClick={() => setAddModalOpen(true)}>
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add business
            </span>
          </Button>
        </div>

        {businesses.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white py-16 text-center text-gray-500 shadow-sm">
            No businesses yet. Add your first one.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <ul className="divide-y divide-gray-200">
              {businesses.map((business) => (
                <li
                  key={business.id}
                  className="flex items-start justify-between gap-3 px-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">{business.name}</p>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {business.email}
                    </p>
                    <FeatureBadges
                      clientsEnabled={business.clientsEnabled}
                      leadsEnabled={business.leadsEnabled}
                    />
                    <p className="mt-2 text-xs text-gray-400">
                      Created {formatDate(business.createdAt.slice(0, 10))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditBusiness(business)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
                    aria-label={`Edit ${business.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <AddBusinessModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdded={(name) =>
          showToast(`${name} created. Owner can sign in with their email.`)
        }
      />

      <EditBusinessModal
        business={editBusiness}
        isOpen={Boolean(editBusiness)}
        onClose={() => setEditBusiness(null)}
        onSaved={(updated) => showToast(`${updated.name} updated.`)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
