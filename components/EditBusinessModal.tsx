"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Business } from "@/lib/types";
import { validateBusinessFeatures } from "@/lib/business-features";
import { updateBusiness } from "@/lib/businesses-db";
import { FeatureToggles } from "./FeatureToggles";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface EditBusinessModalProps {
  business: Business | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (business: Business) => void;
}

export function EditBusinessModal({
  business,
  isOpen,
  onClose,
  onSaved,
}: EditBusinessModalProps) {
  const [name, setName] = useState("");
  const [clientsEnabled, setClientsEnabled] = useState(true);
  const [leadsEnabled, setLeadsEnabled] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !business) return;
    setName(business.name);
    setClientsEnabled(business.clientsEnabled);
    setLeadsEnabled(business.leadsEnabled);
    setError("");
  }, [isOpen, business]);

  function handleClose() {
    if (saving) return;
    onClose();
  }

  async function handleSave() {
    if (!business) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Business name is required.");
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
      const updated: Business = {
        ...business,
        name: trimmedName,
        clientsEnabled,
        leadsEnabled,
      };

      await updateBusiness(updated);
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update business.");
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen && Boolean(business)}
      onClose={handleClose}
      title="Edit business"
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
            <p className="text-sm font-medium text-gray-700">Saving…</p>
          </div>
        )}

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">
            Business name <span className="text-red-500">*</span>
          </span>
          <input
            type="text"
            value={name}
            disabled={saving}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            className="w-full rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e] disabled:bg-gray-50"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">Owner email</span>
          <input
            type="email"
            value={business?.email ?? ""}
            disabled
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 text-base text-gray-500"
          />
        </label>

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
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </span>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
