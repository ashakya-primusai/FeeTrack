"use client";

import { History } from "lucide-react";
import type { DerivedClient, Payment } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
import { Modal } from "./ui/Modal";

interface PaymentHistoryModalProps {
  client: DerivedClient | null;
  payments: Payment[];
  isOpen: boolean;
  onClose: () => void;
}

const KIND_LABELS: Record<Payment["kind"], string> = {
  initial: "Initial",
  renewal: "Renewal",
  partial: "Payment",
};

const KIND_CLASSES: Record<Payment["kind"], string> = {
  initial: "bg-blue-100 text-blue-800",
  renewal: "bg-amber-100 text-amber-800",
  partial: "bg-green-100 text-green-800",
};

export function PaymentHistoryModal({
  client,
  payments,
  isOpen,
  onClose,
}: PaymentHistoryModalProps) {
  if (!client) return null;

  const name = `${client.firstName} ${client.lastName}`.trim();
  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment history">
      <div className="space-y-4">
        <div className="rounded-lg bg-gray-100 p-4">
          <p className="font-medium text-gray-900">{name}</p>
          <p className="mt-1 text-sm text-gray-500">{client.phone}</p>
          <p className="mt-2 text-sm text-gray-600">
            Total recorded:{" "}
            <span className="font-semibold text-gray-900">
              {formatINR(totalPaid)}
            </span>
            {payments.length > 0 && (
              <span className="text-gray-400">
                {" "}
                · {payments.length}{" "}
                {payments.length === 1 ? "payment" : "payments"}
              </span>
            )}
          </p>
        </div>

        {payments.length === 0 ? (
          <div className="rounded-lg border border-gray-200 py-12 text-center text-sm text-gray-500">
            No payments recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
            {payments.map((payment) => (
              <li key={payment.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatINR(payment.amount)}
                    </p>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {payment.monthsPaid}{" "}
                      {payment.monthsPaid === 1 ? "month" : "months"} ·{" "}
                      {formatINR(payment.monthlyFee)}/mo
                    </p>
                    {payment.updateMonthlyFee && (
                      <p className="mt-0.5 text-xs text-gray-400">
                        Monthly fee updated
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${KIND_CLASSES[payment.kind]}`}
                    >
                      {KIND_LABELS[payment.kind]}
                    </span>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(payment.paidAt.slice(0, 10))}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
