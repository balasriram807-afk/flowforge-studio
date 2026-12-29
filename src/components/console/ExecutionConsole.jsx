// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useState } from 'react';
import {
  Terminal,
  FileOutput,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
  Copy,
  Download,
} from 'lucide-react';
import { formatDuration, formatValue, slugifyFilename } from '../../utils/format';
import { copyToClipboard, downloadJson } from '../../utils/fileIO';

export function ExecutionConsole({
  logs,
  outputs,
  errors,
  status,
  durationMs,
  onClear,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('logs');
  const [collapsed, setCollapsed] = useState(false);

  const handleCopy = async (val, label) => {
    await copyToClipboard(formatValue(val));
    onNotify?.({ type: 'success', title: 'Copied', message: `"${label}" copied to clipboard.` });
  };

  const handleDownload = (val, label) => {
    downloadJson(val, `${slugifyFilename(label)}.json`);
    onNotify?.({ type: 'info', title: 'Downloaded', message: `Saved "${label}" as JSON.` });
  };

  return (
    <section
      className={`ff-console ${collapsed ? 'collapsed' : ''}`}
      aria-label="Execution Console"
    >
      <div className="ff-console-bar">
        <div className="ff-console-tabs" role="tablist">
          <button
            type="button"
            className={`ff-tab ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('logs');
              setCollapsed(false);
            }}
            role="tab"
            aria-selected={activeTab === 'logs'}
            id="console-tab-logs"
          >
            <Terminal size={13} />
            Logs
            <span className="ff-tab-count">{logs.length}</span>
          </button>

          <button
            type="button"
            className={`ff-tab ${activeTab === 'output' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('output');
              setCollapsed(false);
            }}
            role="tab"
            aria-selected={activeTab === 'output'}
            id="console-tab-output"
          >
            <FileOutput size={13} />
            Output
            <span className="ff-tab-count">{outputs.length}</span>
          </button>

          <button
            type="button"
            className={`ff-tab ${activeTab === 'errors' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('errors');
              setCollapsed(false);
            }}
            role="tab"
            aria-selected={activeTab === 'errors'}
            id="console-tab-errors"
          >
            <AlertCircle size={13} />
            Errors
            <span className={`ff-tab-count ${errors.length > 0 ? 'error' : ''}`}>
              {errors.length}
            </span>
          </button>
        </div>

        <div className="ff-console-meta">
          {status && status !== 'idle' && (
            <span
              className={`ff-badge ${
                status === 'completed'
                  ? 'success'
                  : status === 'failed'
                  ? ''
                  : status === 'running'
                  ? 'primary'
                  : 'warn'
              }`}
              style={
                status === 'failed'
                  ? {
                      color: 'var(--accent-danger)',
                      background: 'var(--accent-danger-soft)',
                      borderColor: 'var(--accent-danger-border)',
                    }
                  : undefined
              }
            >
              {status}
            </span>
          )}
          {durationMs != null && <span>{formatDuration(durationMs)}</span>}

          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onClear}
            title="Clear console"
            aria-label="Clear console"
          >
            <Trash2 size={13} />
          </button>

          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand console' : 'Collapse console'}
            aria-label={collapsed ? 'Expand console' : 'Collapse console'}
          >
            {collapsed ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="ff-console-body">
          {activeTab === 'logs' &&
            (logs.length === 0 ? (
              <div className="ff-console-empty">
                <Terminal size={20} style={{ opacity: 0.5 }} />
                <span>No execution logs yet. Click <strong>Run</strong> (Ctrl+Enter) to execute your workflow.</span>
              </div>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className="ff-log-row">
                  <span className="ff-log-time">{entry.time}</span>
                  <span className={`ff-log-level ${entry.level}`}>{entry.level}</span>
                  <span className="ff-log-node" title={entry.nodeLabel}>
                    {entry.nodeLabel}
                  </span>
                  <span className="ff-log-msg">{entry.message}</span>
                  <span className="ff-log-dur">
                    {entry.durationMs != null ? formatDuration(entry.durationMs) : ''}
                  </span>
                </div>
              ))
            ))}

          {activeTab === 'output' &&
            (outputs.length === 0 ? (
              <div className="ff-console-empty">
                <FileOutput size={20} style={{ opacity: 0.5 }} />
                <span>No output produced yet. Connect an Output node and run the workflow.</span>
              </div>
            ) : (
              outputs.map((out, idx) => (
                <div key={`${out.nodeId}_${idx}`} className="ff-console-output-card">
                  <div className="ff-console-output-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 12.5 }}>{out.label}</strong>
                      <span className="ff-badge">{out.displayMode}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {formatDuration(out.durationMs)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="ff-btn ff-btn-secondary ff-btn-sm"
                        onClick={() => handleCopy(out.value, out.label)}
                      >
                        <Copy size={12} /> Copy
                      </button>
                      <button
                        type="button"
                        className="ff-btn ff-btn-secondary ff-btn-sm"
                        onClick={() => handleDownload(out.value, out.label)}
                      >
                        <Download size={12} /> JSON
                      </button>
                    </div>
                  </div>
                  <pre className="ff-console-output-pre">{formatValue(out.value)}</pre>
                </div>
              ))
            ))}

          {activeTab === 'errors' &&
            (errors.length === 0 ? (
              <div className="ff-console-empty">
                <AlertCircle size={20} style={{ opacity: 0.5 }} />
                <span>No errors recorded.</span>
              </div>
            ) : (
              errors.map((entry) => (
                <div key={entry.id} className="ff-log-row">
                  <span className="ff-log-time">{entry.time}</span>
                  <span className="ff-log-level error">error</span>
                  <span className="ff-log-node">{entry.nodeLabel}</span>
                  <span className="ff-log-msg" style={{ color: 'var(--accent-danger)' }}>
                    {entry.message}
                  </span>
                  <span className="ff-log-dur">
                    {entry.durationMs != null ? formatDuration(entry.durationMs) : ''}
                  </span>
                </div>
              ))
            ))}
        </div>
      )}
    </section>
  );
}
