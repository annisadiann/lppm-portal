import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

export function Toast({ visible, title, message, onClose }) {
  if (!visible) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className="toast-card">
        <div className="toast-icon-circle">
          <CheckCircle2 size={21} strokeWidth={2.2} />
        </div>
        <div className="toast-body">
          <div className="toast-title">{title}</div>
          <div className="toast-message">{message}</div>
        </div>
        <button
          type="button"
          className="toast-close"
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
