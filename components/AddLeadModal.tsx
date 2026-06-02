"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/types";
import { getOwnerSession } from "@/lib/auth";
import { addLead } from "@/lib/leads-db";
import { parseName } from "@/lib/utils";
import { LEAD_STATUS_OPTIONS } from "./LeadStatusBadge";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: (lead: Lead) => void;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  source: string;
  status: LeadStatus;
  notes: string;
}

function defaultForm(): FormState {
  return {
    name: "",
    phone: "",
    email: "",
    source: "",
    status: "new",
    notes: "",
  };
}

const SOURCE_OPTIONS = [
  "Website",
  "Referral",
  "Walk-in",
  "Social media",
  "Phone call",
  "Other",
];

export function AddLeadModal({ isOpen, onClose, onAdded }: AddLeadModalProps) {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(defaultForm());
      setError("");
    }
  }, [isOpen]);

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

    const session = getOwnerSession();
    if (!session) {
      setError("Session expired. Please sign in again.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const { firstName, lastName } = parseName(form.name);

      const lead: Lead = {
        id: crypto.randomUUID(),
        businessId: session.businessId,
        firstName,
        lastName,
        phone: form.phone.trim(),
        status: form.status,
        createdAt: new Date().toISOString(),
      };

      if (form.email.trim()) lead.email = form.email.trim();
      if (form.source.trim()) lead.source = form.source.trim();
      if (form.notes.trim()) lead.notes = form.notes.trim();

      await addLead(lead);
      onAdded(lead);
      setForm(defaultForm());
      setError("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add enquiry.");
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add enquiry"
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
            <p className="text-sm font-medium text-gray-700">Adding enquiry…</p>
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
        <Field
          label="Email"
          type="email"
          value={form.email}
          disabled={saving}
          onChange={(v) => updateField("email", v)}
          placeholder="optional@email.com"
        />

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">Source</span>
          <select
            value={form.source}
            disabled={saving}
            onChange={(e) => updateField("source", e.target.value)}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
          >
            <option value="">Select source (optional)</option>
            {SOURCE_OPTIONS.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">Status</span>
          <select
            value={form.status}
            disabled={saving}
            onChange={(e) => updateField("status", e.target.value as LeadStatus)}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
          >
            {LEAD_STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">Notes</span>
          <textarea
            value={form.notes}
            disabled={saving}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Any details about the enquiry…"
            rows={3}
            className="w-full resize-none rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50 disabled:text-gray-500"
          />
        </label>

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
              "Add enquiry"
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
  disabled,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  inputMode?: "numeric" | "tel";
  placeholder?: string;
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
    </label>
  );
}
