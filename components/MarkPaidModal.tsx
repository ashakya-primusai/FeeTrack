"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Client, DerivedClient } from "@/lib/types";
import {
  applyPartialPayment,
  deriveClient,
  formatDate,
  formatINR,
} from "@/lib/utils";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface MarkPaidModalProps {
  client: DerivedClient | null;
  onClose: () => void;
  onConfirm: (monthsPaid: number, amount: number) => Promise<void>;
}

export function MarkPaidModal({
  client,
  onClose,
  onConfirm,
}: MarkPaidModalProps) {
  const [monthsPaid, setMonthsPaid] = useState("1");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isOverdue = client?.subscriptionEnded ?? false;
  const maxMonths = client?.renewalMonthsOwed ?? 1;

  useEffect(() => {
    if (!client) return;

    const defaultMonths = isOverdue
      ? 1
      : client.subscriptionMonths;
    const suggestedAmount = isOverdue
      ? client.monthlyFee * defaultMonths
      : client.feesDue > 0
        ? client.feesDue
        : client.totalFee - client.amountPaid;

    setMonthsPaid(String(defaultMonths));
    setAmount(String(suggestedAmount));
    setError("");
    setSaving(false);
  }, [client, isOverdue]);

  const preview = useMemo(() => {
    if (!client) return null;

    const months = Number(monthsPaid) || 0;
    const paid = Number(amount) || 0;
    if (!months || !paid) return null;

    const updated = applyPartialPayment(client as Client, months, paid);
    const derived = deriveClient(updated);

    const monthsRemaining = isOverdue
      ? Math.max(0, client.renewalMonthsOwed - months)
      : 0;

    return {
      newDueDate: formatDate(derived.dueDate),
      monthlyFee: paid / months,
      feesDue: derived.feesDue,
      monthsRemaining,
    };
  }, [client, monthsPaid, amount, isOverdue]);

  function handleClose() {
    if (saving) return;
    onClose();
  }

  async function handleConfirm() {
    if (!client) return;

    const months = Number(monthsPaid);
    const paid = Number(amount);

    if (!months || months < 1) {
      setError("Enter months paid.");
      return;
    }
    if (isOverdue && months > maxMonths) {
      setError(`Cannot exceed ${maxMonths} months currently due.`);
      return;
    }
    if (!paid || paid <= 0) {
      setError("Enter amount paid.");
      return;
    }
    if (paid % months !== 0) {
      setError(`Amount must divide evenly across ${months} month(s).`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onConfirm(months, paid);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to record payment.",
      );
      setSaving(false);
    }
  }

  if (!client) return null;

  const name = `${client.firstName} ${client.lastName}`.trim();

  return (
    <Modal
      isOpen={!!client}
      onClose={handleClose}
      title="Record payment"
      preventClose={saving}
    >
      <div className="relative space-y-4">
        {saving && (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-lg bg-white/90"
            aria-busy="true"
          >
            <Loader2 className="h-8 w-8 animate-spin text-[#1a1a2e]" />
            <p className="text-sm font-medium text-gray-700">Saving…</p>
          </div>
        )}

        <p className="text-sm text-gray-600">
          {name}
          {isOverdue && (
            <span className="block text-amber-600">
              {client.renewalMonthsOwed} months overdue ·{" "}
              {formatINR(client.feesDue)} due
            </span>
          )}
        </p>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">
            Months paid <span className="text-red-500">*</span>
          </span>
          <select
            value={monthsPaid}
            disabled={saving}
            onChange={(e) => {
              const m = Number(e.target.value);
              setMonthsPaid(e.target.value);
              if (isOverdue) {
                setAmount(String(client.monthlyFee * m));
              }
              setError("");
            }}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50"
          >
            {Array.from(
              { length: isOverdue ? maxMonths : client.subscriptionMonths },
              (_, i) => i + 1,
            ).map((month) => (
              <option key={month} value={String(month)}>
                {month} {month === 1 ? "month" : "months"}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">
            Amount paid (₹) <span className="text-red-500">*</span>
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={amount}
            disabled={saving}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50"
          />
          <span className="mt-1 block text-xs text-gray-400">
            Due date extends by months paid from current due date
          </span>
        </label>

        {preview && (
          <div className="rounded-lg bg-gray-100 p-4 text-sm">
            <dl className="grid grid-cols-2 gap-2">
              <dt className="text-gray-500">Monthly fee</dt>
              <dd className="font-medium text-gray-900">
                {formatINR(preview.monthlyFee)}/mo
              </dd>
              <dt className="text-gray-500">New due date</dt>
              <dd className="font-medium text-gray-900">
                {preview.newDueDate}
              </dd>
              {isOverdue && preview.monthsRemaining > 0 && (
                <>
                  <dt className="text-gray-500">Still due</dt>
                  <dd className="font-medium text-amber-600">
                    {preview.monthsRemaining}{" "}
                    {preview.monthsRemaining === 1 ? "month" : "months"} ·{" "}
                    {formatINR(preview.feesDue)}
                  </dd>
                </>
              )}
              {isOverdue && preview.monthsRemaining === 0 && (
                <>
                  <dt className="text-gray-500">Still due</dt>
                  <dd className="font-medium text-green-600">Cleared</dd>
                </>
              )}
            </dl>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={saving}>
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </span>
            ) : (
              "Save payment"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
