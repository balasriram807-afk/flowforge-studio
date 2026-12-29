// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import {
  FolderOpen,
  Plus,
  Copy,
  Trash2,
  RotateCcw,
  X,
  Clock,
  Layers,
  Play,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/format';

export function WorkflowManagerModal({
  open,
  workflows,
  activeWorkflowId,
  onClose,
  onCreateWorkflow,
  onLoadWorkflow,
  onDuplicateWorkflow,
  onDeleteWorkflow,
  onResetCanvas,
  onLoadSamples,
}) {
  if (!open) return null;

  return (
    <div className="ff-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="ff-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ff-modal-header">
          <h3 className="ff-modal-title">
            <FolderOpen size={17} style={{ color: 'var(--accent-primary)' }} />
            Workflow Manager
          </h3>
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onClose}
            aria-label="Close workflow manager"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ff-modal-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>
              {workflows.length} saved workflow{workflows.length === 1 ? '' : 's'} in LocalStorage
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="ff-btn ff-btn-secondary ff-btn-sm"
                onClick={onLoadSamples}
              >
                <RotateCcw size={13} /> Restore Samples
              </button>
              <button
                type="button"
                className="ff-btn ff-btn-primary ff-btn-sm"
                onClick={onCreateWorkflow}
                id="btn-new-workflow"
              >
                <Plus size={13} /> New Workflow
              </button>
            </div>
          </div>

          <div className="ff-wf-grid">
            {workflows.map((wf) => {
              const isActive = wf.id === activeWorkflowId;
              return (
                <div key={wf.id} className={`ff-wf-card ${isActive ? 'active' : ''}`}>
                  <div className="ff-wf-card-info">
                    <div className="ff-wf-card-title">
                      <span className="truncate">{wf.name}</span>
                      {isActive && <span className="ff-badge primary">Active</span>}
                      {wf.isSample && <span className="ff-badge warn">Sample</span>}
                      {wf.status && wf.status !== 'Ready' && (
                        <span className={`ff-badge ${wf.status === 'Completed' ? 'success' : ''}`}>
                          {wf.status}
                        </span>
                      )}
                    </div>
                    <div className="ff-wf-card-meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Layers size={11} />
                        {wf.nodes?.length || 0} nodes
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} />
                        {formatRelativeTime(wf.updatedAt)}
                      </span>
                      {wf.description && <span className="truncate">{wf.description}</span>}
                    </div>
                  </div>
                  <div className="ff-wf-card-actions">
                    {!isActive && (
                      <button
                        type="button"
                        className="ff-btn ff-btn-secondary ff-btn-sm"
                        onClick={() => onLoadWorkflow(wf.id)}
                      >
                        <Play size={11} /> Open
                      </button>
                    )}
                    <button
                      type="button"
                      className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
                      onClick={() => onDuplicateWorkflow(wf.id)}
                      title="Duplicate workflow"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
                      onClick={() => onDeleteWorkflow(wf.id)}
                      title="Delete workflow"
                      style={{ color: 'var(--accent-danger)' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ff-modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="ff-btn ff-btn-danger ff-btn-sm"
            onClick={onResetCanvas}
          >
            <RotateCcw size={13} /> Reset Current Canvas
          </button>
          <button type="button" className="ff-btn ff-btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
