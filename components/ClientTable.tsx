"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Bell, Check, History, Trash2 } from "lucide-react";
import type { DerivedClient } from "@/lib/types";
import {
  formatDate,
  formatINR,
  getAvatarLetter,
} from "@/lib/utils";
import { Badge } from "./ui/Badge";

interface ClientTableProps {
  clients: DerivedClient[];
  onMarkPaid: (client: DerivedClient) => void;
  onViewHistory: (client: DerivedClient) => void;
  onDelete: (client: DerivedClient) => void;
  onReminder: (client: DerivedClient) => void;
}

export function ClientTable({
  clients,
  onMarkPaid,
  onViewHistory,
  onDelete,
  onReminder,
}: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white py-16 text-center text-gray-500 shadow-sm">
        No clients match this filter.
      </div>
    );
  }

  return (
    <>
      {/* Mobile card list */}
      <div className="flex flex-col gap-3 md:hidden">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
            onMarkPaid={onMarkPaid}
            onViewHistory={onViewHistory}
            onDelete={onDelete}
            onReminder={onReminder}
          />
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm md:block">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Subscription</th>
              <th className="px-4 py-3">Fees due</th>
              <th className="px-4 py-3">Start date</th>
              <th className="px-4 py-3">Due date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Overdue</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {clients.map((client) => (
              <tr key={client.id} className="text-gray-900">
                <td className="px-4 py-3">
                  <ClientCell client={client} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{client.phone}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {client.subscriptionMonths} mo ·{" "}
                  {formatINR(client.monthlyFee)}/mo
                </td>
                <td className="min-w-[140px] px-4 py-3">
                  <FeeCell client={client} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(client.startDate)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(client.dueDate)}
                </td>
                <td className="px-4 py-3">
                  <Badge status={client.status} />
                </td>
                <td className="px-4 py-3">
                  <OverdueCell client={client} />
                </td>
                <td className="px-4 py-3">
                  <ActionButtons
                    client={client}
                    onMarkPaid={onMarkPaid}
                    onViewHistory={onViewHistory}
                    onDelete={onDelete}
                    onReminder={onReminder}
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

function ClientCard({
  client,
  onMarkPaid,
  onViewHistory,
  onDelete,
  onReminder,
}: {
  client: DerivedClient;
} & Omit<ClientTableProps, "clients">) {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <ClientCell client={client} />
        <Badge status={client.status} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div>
          <dt className="text-gray-400">Phone</dt>
          <dd className="text-gray-900">{client.phone}</dd>
        </div>
        <div>
          <dt className="text-gray-400">Due date</dt>
          <dd className="text-gray-900">{formatDate(client.dueDate)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-gray-400">Subscription</dt>
          <dd className="text-gray-900">
            {client.subscriptionMonths} mo · {formatINR(client.monthlyFee)}
            /mo
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="mb-1 text-gray-400">Fees due</dt>
          <dd>
            <FeeCell client={client} />
          </dd>
        </div>
        <div>
          <dt className="text-gray-400">Overdue</dt>
          <dd>
            <OverdueCell client={client} />
          </dd>
        </div>
        <div>
          <dt className="text-gray-400">Start</dt>
          <dd className="text-gray-900">{formatDate(client.startDate)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
        <ActionButtons
          client={client}
          onMarkPaid={onMarkPaid}
          onViewHistory={onViewHistory}
          onDelete={onDelete}
          onReminder={onReminder}
        />
      </div>
    </article>
  );
}

function ClientCell({ client }: { client: DerivedClient }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1a1a2e] text-xs font-medium text-white">
        {getAvatarLetter(client.firstName, client.lastName)}
      </div>
      <div className="min-w-0">
        <p className="truncate font-medium">
          {client.firstName} {client.lastName}
        </p>
        {client.email && (
          <p className="truncate text-xs text-gray-500">{client.email}</p>
        )}
      </div>
    </div>
  );
}

function FeeCell({ client }: { client: DerivedClient }) {
  if (client.feesDue === 0) {
    return <span className="text-sm text-gray-500">—</span>;
  }

  return (
    <div>
      <p className="font-medium text-gray-900">{formatINR(client.feesDue)}</p>
      {client.subscriptionEnded && client.renewalMonthsOwed > 0 && (
        <p className="text-xs text-gray-500">
          {client.renewalMonthsOwed}{" "}
          {client.renewalMonthsOwed === 1 ? "month" : "months"} ·{" "}
          {formatINR(client.monthlyFee)}/mo
        </p>
      )}
    </div>
  );
}

function OverdueCell({ client }: { client: DerivedClient }) {
  if (client.overdueDays > 0) {
    const label =
      client.overdueDays === 1 ? "1 day" : `${client.overdueDays} days`;
    return (
      <span className="inline-flex items-center gap-1 text-red-600">
        <AlertTriangle className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }
  return <span className="text-gray-400">—</span>;
}

function ActionButtons({
  client,
  onMarkPaid,
  onViewHistory,
  onDelete,
  onReminder,
}: {
  client: DerivedClient;
} & Pick<
  ClientTableProps,
  "onMarkPaid" | "onViewHistory" | "onDelete" | "onReminder"
>) {
  const hasFeesDue = client.feesDue > 0;

  return (
    <div className="flex items-center gap-1">
      <IconButton
        label="Payment history"
        onClick={() => onViewHistory(client)}
      >
        <History className="h-4 w-4" />
      </IconButton>
      {hasFeesDue && (
        <>
          <IconButton
            label="Send reminder"
            onClick={() => onReminder(client)}
          >
            <Bell className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="Record payment"
            onClick={() => onMarkPaid(client)}
          >
            <Check className="h-4 w-4" />
          </IconButton>
        </>
      )}
      <IconButton
        label="Delete"
        onClick={() => onDelete(client)}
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
