// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { Settings, X, RotateCcw } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../utils/storage';

export function SettingsModal({ open, settings, onChange, onClose }) {
  if (!open) return null;

  const update = (key, value) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="ff-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="ff-modal ff-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="ff-modal-header">
          <h3 className="ff-modal-title">
            <Settings size={17} style={{ color: 'var(--accent-primary)' }} />
            Studio Settings
          </h3>
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ff-modal-body">
          <label className="ff-checkbox-row">
            <input
              type="checkbox"
              checked={Boolean(settings.autoSave)}
              onChange={(e) => update('autoSave', e.target.checked)}
            />
            Auto-save changes to LocalStorage
          </label>

          <label className="ff-checkbox-row">
            <input
              type="checkbox"
              checked={Boolean(settings.showMiniMap)}
              onChange={(e) => update('showMiniMap', e.target.checked)}
            />
            Show canvas mini-map
          </label>

          <label className="ff-checkbox-row">
            <input
              type="checkbox"
              checked={Boolean(settings.snapToGrid)}
              onChange={(e) => update('snapToGrid', e.target.checked)}
            />
            Snap nodes to 16px grid
          </label>

          <label className="ff-checkbox-row">
            <input
              type="checkbox"
              checked={Boolean(settings.animatedEdges)}
              onChange={(e) => update('animatedEdges', e.target.checked)}
            />
            Animate workflow connection lines
          </label>

          <div className="ff-field">
            <label htmlFor="set-max-steps">Safety Limit (Max Execution Steps)</label>
            <input
              id="set-max-steps"
              type="number"
              min={10}
              max={1000}
              value={settings.maxSteps ?? 100}
              onChange={(e) => update('maxSteps', Math.max(10, Number(e.target.value) || 100))}
            />
            <span className="ff-field-hint">Prevents accidental infinite loops during execution.</span>
          </div>
        </div>

        <div className="ff-modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm"
            onClick={() => onChange({ ...DEFAULT_SETTINGS })}
          >
            <RotateCcw size={13} /> Reset Defaults
          </button>
          <button type="button" className="ff-btn ff-btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
