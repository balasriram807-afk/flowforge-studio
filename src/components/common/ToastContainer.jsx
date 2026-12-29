// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warn: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: 'var(--accent-secondary)',
  error: 'var(--accent-danger)',
  warn: 'var(--accent-highlight)',
  info: 'var(--accent-primary)',
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="ff-toast-container" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div key={toast.id} className={`ff-toast ${toast.type}`} role="status">
            <Icon size={16} style={{ color: COLORS[toast.type], marginTop: 1, flexShrink: 0 }} />
            <div className="ff-toast-content">
              <div className="ff-toast-title">{toast.title}</div>
              {toast.message && <div className="ff-toast-msg">{toast.message}</div>}
            </div>
            <button
              type="button"
              className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
