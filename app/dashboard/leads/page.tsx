"use client";

import { useCallback, useMemo, useState } from "react";
import { AddLeadModal } from "@/components/AddLeadModal";
import { EditLeadModal } from "@/components/EditLeadModal";
import { LeadsFilterBar } from "@/components/LeadsFilterBar";
import { LeadsStatsRow } from "@/components/LeadsStatsRow";
import {
  LeadsTable,
  matchesLeadDateRange,
  matchesLeadSearch,
  sortLeadsByDate,
} from "@/components/LeadsTable";
import { Toast, type ToastItem } from "@/components/ui/Toast";
import { deleteLead } from "@/lib/leads-db";
import { useLeads, useLeadsReady } from "@/lib/leads-store";
import type { Lead, LeadDateSort, LeadFilterType } from "@/lib/types";

export default function LeadsPage() {
  const leads = useLeads();
  const leadsReady = useLeadsReady();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LeadFilterType>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [dateSort, setDateSort] = useState<LeadDateSort>("newest");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string) => {
    setToasts((prev) => [...prev, { id: crypto.randomUUID(), message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const filtered = useMemo(() => {
    const matched = leads.filter((lead) => {
      const searchMatch = matchesLeadSearch(lead, search);
      const statusMatch = filter === "all" || lead.status === filter;
      const dateMatch = matchesLeadDateRange(lead, dateFrom, dateTo);
      return searchMatch && statusMatch && dateMatch;
    });
    return sortLeadsByDate(matched, dateSort);
  }, [leads, search, filter, dateFrom, dateTo, dateSort]);

  async function handleDelete(lead: Lead) {
    const name = `${lead.firstName} ${lead.lastName}`.trim();
    await deleteLead(lead.id);
    showToast(`${name} removed.`);
  }

  if (!leadsReady) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-gray-500">
        Loading enquiries…
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 p-4 pb-safe">
        <LeadsStatsRow leads={leads} />
        <LeadsFilterBar
          search={search}
          filter={filter}
          dateFrom={dateFrom}
          dateTo={dateTo}
          dateSort={dateSort}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
          onDateSortChange={setDateSort}
          onClearFilters={() => {
            setFilter("all");
            setDateFrom("");
            setDateTo("");
            setDateSort("newest");
          }}
          onAddClick={() => setAddModalOpen(true)}
        />
        <LeadsTable
          leads={filtered}
          onEdit={(lead) => setEditLead(lead)}
          onDelete={handleDelete}
        />
      </div>

      <AddLeadModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdded={(lead) => {
          showToast(`${lead.firstName} ${lead.lastName} added.`);
        }}
      />

      <EditLeadModal
        lead={editLead}
        onClose={() => setEditLead(null)}
        onUpdated={(lead) => {
          showToast(`${lead.firstName} ${lead.lastName} updated.`);
        }}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
