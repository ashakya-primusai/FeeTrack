"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  preventClose?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  preventClose = false,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={preventClose ? undefined : onClose}
      role="presentation"
    >
      <div
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-sm sm:max-h-[90vh] sm:max-w-lg sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <h2 id="modal-title" className="text-lg font-semibold text-gray-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={preventClose}
            className="flex h-10 w-10 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 pb-safe">{children}</div>
      </div>
    </div>
  );
}
