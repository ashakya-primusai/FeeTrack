"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Client } from "@/lib/types";
import { getOwnerSession } from "@/lib/auth";
import { addClient } from "@/lib/storage";
import { addPayment, buildPayment } from "@/lib/payments-db";
import {
  DEFAULT_MONTHLY_FEE,
  deriveClient,
  formatDate,
  formatINR,
  parseName,
  resolveMonthlyFee,
  todayDateString,
} from "@/lib/utils";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: (client: Client) => void;
}

interface FormState {
  name: string;
  phone: string;
  subscriptionMonths: string;
  amountPaid: string;
  startDate: string;
}

function defaultForm(): FormState {
  return {
    name: "",
    phone: "",
    subscriptionMonths: "1",
    amountPaid: "0",
    startDate: todayDateString(),
  };
}

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);

export function AddClientModal({
  isOpen,
  onClose,
  onAdded,
}: AddClientModalProps) {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(defaultForm());
      setError("");
    }
  }, [isOpen]);

  const subscriptionMonths = Number(form.subscriptionMonths) || 1;
  const amountPaid = Number(form.amountPaid) || 0;
  const monthlyFee = resolveMonthlyFee(amountPaid, subscriptionMonths);

  const preview = useMemo(() => {
    const { firstName, lastName } = parseName(form.name);

    const draft: Client = {
      id: "preview",
      businessId: "preview",
      firstName: firstName || "—",
      lastName: lastName || "—",
      phone: form.phone,
      monthlyFee,
      subscriptionMonths,
      amountPaid,
      startDate: form.startDate || todayDateString(),
      createdAt: new Date().toISOString(),
    };

    const derived = deriveClient(draft);
    return {
      monthlyFee,
      feesDue: derived.feesDue,
      startDate: formatDate(draft.startDate),
      dueDate: formatDate(derived.dueDate),
    };
  }, [
    form.name,
    form.phone,
    form.amountPaid,
    form.startDate,
    subscriptionMonths,
    monthlyFee,
    amountPaid,
  ]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function handleClose() {
    if (saving) return;
    setForm(defaultForm());
    setError("");
    onClose();
  }

  async function handleAdd() {
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Phone number is required.");
      return;
    }
    if (!form.startDate) {
      setError("Start date is required.");
      return;
    }

    const paid = Number(form.amountPaid) || 0;
    if (
      paid > 0 &&
      paid % subscriptionMonths !== 0
    ) {
      setError(
        `Amount paid must divide evenly across ${subscriptionMonths} month${subscriptionMonths === 1 ? "" : "s"}.`,
      );
      return;
    }

    const session = getOwnerSession();
    if (!session) {
      setError("Session expired. Please sign in again.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const fee = resolveMonthlyFee(paid, subscriptionMonths);
      const { firstName, lastName } = parseName(form.name);

      const client: Client = {
        id: crypto.randomUUID(),
        businessId: session.businessId,
        firstName,
        lastName,
        phone: form.phone.trim(),
        monthlyFee: fee,
        subscriptionMonths,
        amountPaid: paid,
        startDate: form.startDate,
        createdAt: new Date().toISOString(),
      };

      await addClient(client);

      if (paid > 0) {
        await addPayment(
          buildPayment({
            businessId: session.businessId,
            clientId: client.id,
            amount: paid,
            monthsPaid: subscriptionMonths,
            monthlyFee: fee,
            updateMonthlyFee: false,
            kind: "initial",
            paidAt: `${form.startDate}T12:00:00.000Z`,
          }),
        );
      }

      onAdded(client);
      setForm(defaultForm());
      setError("");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add client.",
      );
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add client"
      preventClose={saving}
    >
      <div className="relative space-y-4">
        {saving && (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-lg bg-white/90"
            aria-live="polite"
            aria-busy="true"
          >
            <Loader2 className="h-8 w-8 animate-spin text-[#1a1a2e]" />
            <p className="text-sm font-medium text-gray-700">Adding client…</p>
          </div>
        )}
        <Field
          label="Name"
          required
          value={form.name}
          disabled={saving}
          onChange={(v) => updateField("name", v)}
          placeholder="e.g. Priya Sharma"
        />
        <Field
          label="Phone number"
          required
          type="tel"
          inputMode="tel"
          value={form.phone}
          disabled={saving}
          onChange={(v) => updateField("phone", v)}
          placeholder="+91 98100 11234"
        />

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">
            Subscription <span className="text-red-500">*</span>
          </span>
          <select
            value={form.subscriptionMonths}
            disabled={saving}
            onChange={(e) => updateField("subscriptionMonths", e.target.value)}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
          >
            {MONTH_OPTIONS.map((month) => (
              <option key={month} value={String(month)}>
                {month} {month === 1 ? "month" : "months"}
              </option>
            ))}
          </select>
        </label>

        <Field
          label="Amount paid (₹)"
          type="number"
          inputMode="numeric"
          value={form.amountPaid}
          disabled={saving}
          onChange={(v) => updateField("amountPaid", v)}
          hint={
            amountPaid > 0
              ? `Monthly fee: ${formatINR(monthlyFee)}/mo`
              : `Unpaid — defaults to ${formatINR(DEFAULT_MONTHLY_FEE)}/mo`
          }
        />

        <Field
          label="Start date"
          required
          type="date"
          value={form.startDate}
          disabled={saving}
          onChange={(v) => updateField("startDate", v)}
        />

        <div className="rounded-lg bg-gray-100 p-4 text-sm">
          <dl className="grid grid-cols-2 gap-2">
            <SummaryRow
              label="Monthly fee"
              value={formatINR(preview.monthlyFee) + "/mo"}
            />
            <SummaryRow
              label="Fees due"
              value={
                preview.feesDue > 0 ? formatINR(preview.feesDue) : "—"
              }
            />
            <SummaryRow label="Start date" value={preview.startDate} />
            <SummaryRow label="Due date" value={preview.dueDate} />
          </dl>
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleAdd} disabled={saving}>
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding…
              </span>
            ) : (
              "Add client"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Field({
  label,
  required,
  value,
  onChange,
  type = "text",
  inputMode,
  placeholder,
  hint,
  disabled,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  inputMode?: "numeric" | "tel";
  placeholder?: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-gray-500">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
      />
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium text-gray-900">{value}</dd>
    </>
  );
}
