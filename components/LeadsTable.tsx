"use client";

import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { Lead } from "@/lib/types";
import { formatDate, getAvatarLetter, normalizePhone } from "@/lib/utils";
import { LeadStatusBadge } from "./LeadStatusBadge";

interface LeadsTableProps {
  leads: Lead[];
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadsTable({ leads, onEdit, onDelete }: LeadsTableProps) {
  if (leads.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white py-16 text-center text-gray-500 shadow-sm">
        No enquiries match this filter.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {leads.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm md:block">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
              <th className="px-4 py-3">Enquiry</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {leads.map((lead) => (
              <tr key={lead.id} className="text-gray-900">
                <td className="px-4 py-3">
                  <LeadCell lead={lead} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{lead.phone}</td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                  {lead.source ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(lead.createdAt.slice(0, 10))}
                </td>
                <td className="max-w-[200px] px-4 py-3">
                  <NotesCell notes={lead.notes} />
                </td>
                <td className="px-4 py-3">
                  <ActionButtons
                    lead={lead}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function LeadCard({
  lead,
  onEdit,
  onDelete,
}: {
  lead: Lead;
} & Pick<LeadsTableProps, "onEdit" | "onDelete">) {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <LeadCell lead={lead} />
        <LeadStatusBadge status={lead.status} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <dt className="text-gray-400">Phone</dt>
          <dd className="text-gray-900">{lead.phone}</dd>
        </div>
        <div>
          <dt className="text-gray-400">Received</dt>
          <dd className="text-gray-900">
            {formatDate(lead.createdAt.slice(0, 10))}
          </dd>
        </div>
        <div>
          <dt className="text-gray-400">Source</dt>
          <dd className="text-gray-900">{lead.source ?? "—"}</dd>
        </div>
        {lead.notes && (
          <div className="col-span-2">
            <dt className="text-gray-400">Notes</dt>
            <dd className="text-gray-700">{lead.notes}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
        <ActionButtons lead={lead} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </article>
  );
}

function LeadCell({ lead }: { lead: Lead }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1a1a2e] text-xs font-medium text-white">
        {getAvatarLetter(lead.firstName, lead.lastName)}
      </div>
      <div className="min-w-0">
        <p className="truncate font-medium">
          {lead.firstName} {lead.lastName}
        </p>
        {lead.email && (
          <p className="truncate text-xs text-gray-500">{lead.email}</p>
        )}
      </div>
    </div>
  );
}

function NotesCell({ notes }: { notes?: string }) {
  if (!notes) return <span className="text-gray-400">—</span>;
  return (
    <p className="truncate text-gray-600" title={notes}>
      {notes}
    </p>
  );
}

function ActionButtons({
  lead,
  onEdit,
  onDelete,
}: {
  lead: Lead;
} & Pick<LeadsTableProps, "onEdit" | "onDelete">) {
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Edit enquiry" onClick={() => onEdit(lead)}>
        <Pencil className="h-4 w-4" />
      </IconButton>
      <IconButton
        label="Delete"
        onClick={() => onDelete(lead)}
        className="hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </IconButton>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`flex h-10 w-10 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 ${className}`}
    >
      {children}
    </button>
  );
}

export function getLeadDateKey(lead: Lead): string {
  return lead.createdAt.slice(0, 10);
}

export function matchesLeadSearch(lead: Lead, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const name = `${lead.firstName} ${lead.lastName}`.toLowerCase();
  const phone = normalizePhone(lead.phone);
  const phoneQuery = normalizePhone(q);

  return (
    name.includes(q) ||
    phone.includes(phoneQuery) ||
    (lead.email?.toLowerCase().includes(q) ?? false)
  );
}

export function matchesLeadDateRange(
  lead: Lead,
  from: string,
  to: string,
): boolean {
  const date = getLeadDateKey(lead);
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

export function sortLeadsByDate(
  leads: Lead[],
  sort: "newest" | "oldest",
): Lead[] {
  return [...leads].sort((a, b) => {
    const diff =
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return sort === "newest" ? diff : -diff;
  });
}
