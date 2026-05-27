"use client";

import { useCallback, useMemo, useState } from "react";
import { AddClientModal } from "@/components/AddClientModal";
import { ClientTable } from "@/components/ClientTable";
import { FilterBar } from "@/components/FilterBar";
import { MarkPaidModal } from "@/components/MarkPaidModal";
import { StatsRow } from "@/components/StatsRow";
import { Toast, type ToastItem } from "@/components/ui/Toast";
import { useClients, useClientsReady } from "@/lib/clients-store";
import type { DerivedClient, FilterType } from "@/lib/types";
import { deleteClient, updateClient } from "@/lib/storage";
import {
  applyPartialPayment,
  deriveClient,
  formatINR,
  normalizePhone,
} from "@/lib/utils";

export default function DashboardPage() {
  const clients = useClients();
  const clientsReady = useClientsReady();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [markPaidClient, setMarkPaidClient] = useState<DerivedClient | null>(
    null,
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string) => {
    setToasts((prev) => [
      ...prev,
      { id: crypto.randomUUID(), message },
    ]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const derived = useMemo(
    () => clients.map(deriveClient),
    [clients],
  );

  const filtered = useMemo(() => {
    const query = normalizePhone(search);

    return derived.filter((client) => {
      const phoneMatch =
        !query ||
        normalizePhone(client.phone).includes(query);

      let statusMatch = true;
      if (filter === "paid") statusMatch = client.status === "paid";
      else if (filter === "unpaid") statusMatch = client.status !== "paid";
      else if (filter === "overdue") statusMatch = client.status === "overdue";

      return phoneMatch && statusMatch;
    });
  }, [derived, search, filter]);

  async function handleDelete(clientId: string, name: string) {
    await deleteClient(clientId);
    showToast(`${name} removed.`);
  }

  async function handlePayment(monthsPaid: number, amount: number) {
    if (!markPaidClient) return;

    const raw = clients.find((c) => c.id === markPaidClient.id);
    if (!raw) return;

    const updated = applyPartialPayment(raw, monthsPaid, amount);
    await updateClient(updated);

    const after = deriveClient(updated);
    const name = `${markPaidClient.firstName} ${markPaidClient.lastName}`.trim();

    if (after.feesDue > 0) {
      showToast(
        `${name}: ${formatINR(amount)} recorded. ${formatINR(after.feesDue)} still due.`,
      );
    } else {
      showToast(`${name}: payment recorded.`);
    }
  }

  if (!clientsReady) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-gray-500">
        Loading clients…
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 p-4 pb-safe">
        <StatsRow clients={derived} />
        <FilterBar
          search={search}
          filter={filter}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onAddClick={() => setModalOpen(true)}
        />
        <ClientTable
          clients={filtered}
          onMarkPaid={(client) => setMarkPaidClient(client)}
          onDelete={(client) =>
            handleDelete(
              client.id,
              `${client.firstName} ${client.lastName}`,
            )
          }
          onReminder={(client) =>
            showToast(
              `Reminder sent to ${client.firstName} ${client.lastName} (${client.phone})`,
            )
          }
        />
      </div>

      <AddClientModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdded={(client) => {
          showToast(`${client.firstName} ${client.lastName} added.`);
        }}
      />

      <MarkPaidModal
        client={markPaidClient}
        onClose={() => setMarkPaidClient(null)}
        onConfirm={handlePayment}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
