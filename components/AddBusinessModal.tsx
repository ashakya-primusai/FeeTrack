"use client";

import { useState } from "react";
import { validateBusinessFeatures } from "@/lib/business-features";
import { createBusiness } from "@/lib/businesses-db";
import { FeatureToggles } from "./FeatureToggles";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface AddBusinessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: (name: string) => void;
}

export function AddBusinessModal({
  isOpen,
  onClose,
  onAdded,
}: AddBusinessModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clientsEnabled, setClientsEnabled] = useState(true);
  const [leadsEnabled, setLeadsEnabled] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setName("");
    setEmail("");
    setPassword("");
    setClientsEnabled(true);
    setLeadsEnabled(true);
    setError("");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  async function handleAdd() {
    if (!name.trim()) {
      setError("Business name is required.");
      return;
    }
    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const featureError = validateBusinessFeatures({
      clientsEnabled,
      leadsEnabled,
    });
    if (featureError) {
      setError(featureError);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createBusiness(name, email, password, {
        clientsEnabled,
        leadsEnabled,
      });
      onAdded(name.trim());
      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create business.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add business">
      <div className="space-y-4">
        <Field
          label="Business name"
          required
          value={name}
          onChange={setName}
          placeholder="e.g. Sharma & Co."
        />
        <Field
          label="Owner email"
          required
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="owner@business.com"
        />
        <Field
          label="Password"
          required
          type="password"
          value={password}
          onChange={setPassword}
          hint="Owner uses this email and password to sign in"
        />

        <FeatureToggles
          clientsEnabled={clientsEnabled}
          leadsEnabled={leadsEnabled}
          disabled={saving}
          onClientsChange={(enabled) => {
            setClientsEnabled(enabled);
            setError("");
          }}
          onLeadsChange={(enabled) => {
            setLeadsEnabled(enabled);
            setError("");
          }}
        />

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
            {saving ? "Creating…" : "Create business"}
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
  placeholder,
  hint,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-gray-500">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
      />
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}
