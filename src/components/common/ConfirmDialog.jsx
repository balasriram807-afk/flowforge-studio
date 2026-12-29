// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="ff-modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="ff-modal ff-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ff-modal-header">
          <h3 className="ff-modal-title">
            {danger && <AlertTriangle size={17} style={{ color: 'var(--accent-danger)' }} />}
            {title}
          </h3>
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onCancel}
            aria-label="Close dialog"
          >
            <X size={15} />
          </button>
        </div>
        <div className="ff-modal-body">
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 13 }}>{message}</p>
        </div>
        <div className="ff-modal-footer">
          <button type="button" className="ff-btn ff-btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`ff-btn ${danger ? 'ff-btn-danger' : 'ff-btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
