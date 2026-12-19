import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-[#111111] border border-white/25 max-w-md w-full p-6 space-y-5 relative shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close confirmation dialog"
          className="absolute top-3 right-3 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#C7C7C7] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3">
          <AlertTriangle
            className={`w-6 h-6 shrink-0 mt-0.5 ${danger ? 'text-[#E50920]' : 'text-white'}`}
          />
          <div className="space-y-2 pr-6">
            <h3 id="confirm-modal-title" className="font-display text-xl uppercase text-white">
              {title}
            </h3>
            <p className="text-sm text-[#C7C7C7] leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] px-5 py-2.5 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onConfirm()}
            className={`min-h-[44px] px-5 py-2.5 text-white text-xs font-semibold uppercase tracking-wider ${
              danger
                ? 'bg-[#E50920] hover:bg-[#A80016]'
                : 'bg-[#181818] border border-white hover:bg-white hover:text-[#080808]'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
