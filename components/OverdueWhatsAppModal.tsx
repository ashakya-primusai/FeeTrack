"use client";

import { useEffect, useState } from "react";
import { ChevronRight, MessageCircle } from "lucide-react";
import type { DerivedClient } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  buildOverdueReminderMessage,
  openWhatsAppReminder,
} from "@/lib/whatsapp";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

interface OverdueWhatsAppModalProps {
  clients: DerivedClient[];
  businessName: string;
  isOpen: boolean;
  onClose: () => void;
  onSent?: (count: number) => void;
}

export function OverdueWhatsAppModal({
  clients,
  businessName,
  isOpen,
  onClose,
  onSent,
}: OverdueWhatsAppModalProps) {
  const [message, setMessage] = useState("");
  const [queueIndex, setQueueIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setMessage(buildOverdueReminderMessage(businessName));
    setQueueIndex(0);
  }, [isOpen, businessName]);

  function sendToClient(client: DerivedClient) {
    openWhatsAppReminder(client.phone, message);
  }

  function sendNextInQueue() {
    const client = clients[queueIndex];
    if (!client) return;

    sendToClient(client);
    const nextIndex = queueIndex + 1;
    setQueueIndex(nextIndex);

    if (nextIndex >= clients.length) {
      onSent?.(clients.length);
    }
  }

  const queueDone = queueIndex >= clients.length;
  const queueLabel = clients.length
    ? `Send next (${Math.min(queueIndex + 1, clients.length)}/${clients.length})`
    : "Send next";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Message overdue clients">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          WhatsApp opens one chat at a time with the number already selected.
          Send the message in WhatsApp, then come back and tap the next client.
        </p>

        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">Message</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            className="w-full resize-none rounded-md border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#1a1a2e] focus:ring-1 focus:ring-[#1a1a2e]"
          />
        </label>

        {clients.length === 0 ? (
          <div className="rounded-lg border border-gray-200 py-10 text-center text-sm text-gray-500">
            No overdue clients right now.
          </div>
        ) : (
          <ul className="max-h-64 divide-y divide-gray-200 overflow-y-auto rounded-lg border border-gray-200">
            {clients.map((client, index) => {
              const name = `${client.firstName} ${client.lastName}`.trim();
              const sent = index < queueIndex;

              return (
                <li
                  key={client.id}
                  className="flex items-center justify-between gap-3 px-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{name}</p>
                    <p className="truncate text-sm text-gray-500">
                      {client.phone} · {formatINR(client.feesDue)} due
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => sendToClient(client)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium ${
                      sent
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    {sent ? "Sent" : "Send"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {clients.length > 1 && !queueDone && (
          <Button fullWidth onClick={sendNextInQueue}>
            <span className="flex items-center justify-center gap-2">
              {queueLabel}
              <ChevronRight className="h-4 w-4" />
            </span>
          </Button>
        )}

        {queueDone && clients.length > 0 && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-center text-sm text-green-800">
            All {clients.length} WhatsApp chats opened. You&apos;re done.
          </p>
        )}

        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
