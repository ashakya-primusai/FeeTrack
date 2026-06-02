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
  onConfirm: (
    monthsPaid: number,
    amount: number,
    updateMonthlyFee: boolean,
  ) => Promise<void>;
}

export function MarkPaidModal({
  client,
  onClose,
  onConfirm,
}: MarkPaidModalProps) {
  const [monthsPaid, setMonthsPaid] = useState("1");
  const [updateMonthlyFee, setUpdateMonthlyFee] = useState(false);
  const [monthlyFeeInput, setMonthlyFeeInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isOverdue = client?.subscriptionEnded ?? false;
  const maxMonths = client?.renewalMonthsOwed ?? 1;

  useEffect(() => {
    if (!client) return;

    const defaultMonths = isOverdue ? 1 : client.subscriptionMonths;

    setMonthsPaid(String(defaultMonths));
    setMonthlyFeeInput(String(client.monthlyFee));
    setUpdateMonthlyFee(false);
    setError("");
    setSaving(false);
  }, [client, isOverdue]);

  const months = Number(monthsPaid) || 0;

  const effectiveMonthlyFee = useMemo(() => {
    if (!client) return 0;
    if (updateMonthlyFee) {
      const entered = Number(monthlyFeeInput);
      return entered > 0 ? entered : client.monthlyFee;
    }
    return client.monthlyFee;
  }, [client, updateMonthlyFee, monthlyFeeInput]);

  const amount = months > 0 ? effectiveMonthlyFee * months : 0;

  const preview = useMemo(() => {
    if (!client || !months || !amount) return null;

    const updated = applyPartialPayment(
      client as Client,
      months,
      amount,
      updateMonthlyFee,
    );
    const derived = deriveClient(updated);

    return {
      newDueDate: formatDate(derived.dueDate),
      monthlyFee: effectiveMonthlyFee,
      amount,
      feesDue: derived.feesDue,
      monthsRemaining: isOverdue ? derived.renewalMonthsOwed : 0,
    };
  }, [client, months, amount, effectiveMonthlyFee, updateMonthlyFee, isOverdue]);

  function handleClose() {
    if (saving) return;
    onClose();
  }

  async function handleConfirm() {
    if (!client) return;

    if (!months || months < 1) {
      setError("Select months paid.");
      return;
    }
    if (isOverdue && months > maxMonths) {
      setError(`Cannot exceed ${maxMonths} months currently due.`);
      return;
    }
    if (updateMonthlyFee && effectiveMonthlyFee <= 0) {
      setError("Enter a valid monthly fee.");
      return;
    }
    if (!amount || amount <= 0) {
      setError("Amount could not be calculated.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onConfirm(months, amount, updateMonthlyFee);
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
              setMonthsPaid(e.target.value);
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

        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-gray-200 px-3 py-3">
          <input
            type="checkbox"
            checked={updateMonthlyFee}
            disabled={saving}
            onChange={(e) => {
              setUpdateMonthlyFee(e.target.checked);
              if (!e.target.checked && client) {
                setMonthlyFeeInput(String(client.monthlyFee));
              }
              setError("");
            }}
            className="h-4 w-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-900">Update monthly fee?</span>
        </label>

        {updateMonthlyFee ? (
          <label className="block">
            <span className="mb-1 block text-xs text-gray-500">
              Monthly fee (₹) <span className="text-red-500">*</span>
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={monthlyFeeInput}
              disabled={saving}
              onChange={(e) => {
                setMonthlyFeeInput(e.target.value);
                setError("");
              }}
              className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50"
            />
          </label>
        ) : (
          <div className="rounded-md bg-gray-50 px-3 py-2.5 text-sm text-gray-600">
            Monthly fee:{" "}
            <span className="font-medium text-gray-900">
              {formatINR(client.monthlyFee)}/mo
            </span>
          </div>
        )}

        <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-3">
          <span className="block text-xs text-gray-500">Amount paid (₹)</span>
          <span className="mt-1 block text-lg font-semibold text-gray-900">
            {amount > 0 ? formatINR(amount) : "—"}
          </span>
          <span className="mt-1 block text-xs text-gray-400">
            {months} {months === 1 ? "month" : "months"} ×{" "}
            {formatINR(effectiveMonthlyFee)}/mo
          </span>
        </div>

        {preview && (
          <div className="rounded-lg bg-gray-100 p-4 text-sm">
            <dl className="grid grid-cols-2 gap-2">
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
