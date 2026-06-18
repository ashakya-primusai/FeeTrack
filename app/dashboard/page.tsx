"use client";

import { useCallback, useMemo, useState } from "react";
import { AddClientModal } from "@/components/AddClientModal";
import { ClientTable } from "@/components/ClientTable";
import { FilterBar } from "@/components/FilterBar";
import { MarkPaidModal } from "@/components/MarkPaidModal";
import { PaymentHistoryModal } from "@/components/PaymentHistoryModal";
import { StatsRow } from "@/components/StatsRow";
import { Toast, type ToastItem } from "@/components/ui/Toast";
import { useClients, useClientsReady } from "@/lib/clients-store";
import { getOwnerSession } from "@/lib/auth";
import { useOwnerBusiness } from "@/lib/business-profile-store";
import type { DerivedClient, FilterType } from "@/lib/types";
import { deleteClient, updateClient } from "@/lib/storage";
import {
  addPayment,
  buildPayment,
  deletePaymentsForClient,
} from "@/lib/payments-db";
import {
  getPaymentsForClient,
  usePayments,
} from "@/lib/payments-store";
import {
  applyPartialPayment,
  deriveClient,
  formatINR,
  normalizePhone,
} from "@/lib/utils";
import {
  buildOverdueReminderMessage,
  openWhatsAppOverdueReminder,
  openWhatsAppReminder,
} from "@/lib/whatsapp";

export default function DashboardPage() {
  const clients = useClients();
  const payments = usePayments();
  const business = useOwnerBusiness();
  const session = getOwnerSession();
  const clientsReady = useClientsReady();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [markPaidClient, setMarkPaidClient] = useState<DerivedClient | null>(
    null,
  );
  const [historyClient, setHistoryClient] = useState<DerivedClient | null>(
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

  const overdueClients = useMemo(
    () => derived.filter((client) => client.status === "overdue"),
    [derived],
  );

  const gymName = business?.name ?? session?.businessName ?? "our gym";
  const reminderMessage = buildOverdueReminderMessage(gymName);

  async function handleMsgOverdue() {
    const result = await openWhatsAppOverdueReminder(
      overdueClients.map((client) => client.phone),
      reminderMessage,
    );

    if (!result) {
      showToast("No valid phone numbers found for overdue clients.");
      return;
    }

    if (result.mode === "single") {
      showToast("WhatsApp opened with reminder for 1 overdue client.");
      return;
    }

    if (result.copied) {
      showToast(
        `${result.count} numbers copied. WhatsApp opened — paste numbers when choosing recipients.`,
      );
      return;
    }

    showToast(
      `WhatsApp opened for ${result.count} overdue clients. Copy numbers from the client list if needed.`,
    );
  }

  async function handleDelete(clientId: string, name: string) {
    await deletePaymentsForClient(clientId);
    await deleteClient(clientId);
    showToast(`${name} removed.`);
  }

  async function handlePayment(
    monthsPaid: number,
    amount: number,
    updateMonthlyFee: boolean,
  ) {
    if (!markPaidClient) return;

    const raw = clients.find((c) => c.id === markPaidClient.id);
    if (!raw) return;

    const monthlyFee = updateMonthlyFee
      ? amount / monthsPaid
      : raw.monthlyFee;

    const updated = applyPartialPayment(
      raw,
      monthsPaid,
      amount,
      updateMonthlyFee,
    );

    await Promise.all([
      updateClient(updated),
      addPayment(
        buildPayment({
          businessId: raw.businessId,
          clientId: raw.id,
          amount,
          monthsPaid,
          monthlyFee,
          updateMonthlyFee,
          kind: markPaidClient.subscriptionEnded ? "renewal" : "partial",
        }),
      ),
    ]);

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
          overdueCount={overdueClients.length}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onAddClick={() => setModalOpen(true)}
          onMsgOverdueClick={handleMsgOverdue}
        />
        <ClientTable
          clients={filtered}
          onMarkPaid={(client) => setMarkPaidClient(client)}
          onViewHistory={(client) => setHistoryClient(client)}
          onDelete={(client) =>
            handleDelete(
              client.id,
              `${client.firstName} ${client.lastName}`,
            )
          }
          onReminder={(client) => {
            openWhatsAppReminder(client.phone, reminderMessage);
            showToast(
              `WhatsApp opened for ${client.firstName} ${client.lastName}.`,
            );
          }}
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

      <PaymentHistoryModal
        client={historyClient}
        payments={
          historyClient
            ? getPaymentsForClient(payments, historyClient.id)
            : []
        }
        isOpen={Boolean(historyClient)}
        onClose={() => setHistoryClient(null)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
