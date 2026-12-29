// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Trash2,
  Check,
  AlertCircle,
  Copy,
  Download,
  X,
} from 'lucide-react';
import {
  getNodeDefinition,
  INPUT_TYPES,
  TRANSFORM_OPERATIONS,
  COMPARISON_OPERATORS,
} from '../../data/nodeDefinitions';
import { NodeIcon } from '../common/NodeIcon';
import { validateNodeConfig } from '../../engine/validator';
import { formatValue } from '../../utils/format';
import { copyToClipboard, downloadJson } from '../../utils/fileIO';

export function ConfigPanel({
  node,
  nodeResult,
  isOpen,
  onClose,
  onApply,
  onDelete,
  onNotify,
}) {
  const [label, setLabel] = useState('');
  const [config, setConfig] = useState({});

  useEffect(() => {
    if (node) {
      setLabel(node.data?.label || getNodeDefinition(node.data?.nodeType).label);
      setConfig({ ...(node.data?.config || {}) });
    }
  }, [node?.id, node?.data?.nodeType]);

  const def = node ? getNodeDefinition(node.data?.nodeType) : null;

  const validationErrors = useMemo(() => {
    if (!node) return [];
    return validateNodeConfig({
      ...node,
      data: { ...node.data, label, config },
    });
  }, [node, label, config]);

  const updateField = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    if (!node) return;
    onApply(node.id, {
      label: label.trim() || def.label,
      config,
    });
  };

  const handleCopyOutput = async () => {
    if (nodeResult?.output === undefined) return;
    await copyToClipboard(formatValue(nodeResult.output));
    onNotify?.({ type: 'success', title: 'Copied', message: 'Node output copied to clipboard.' });
  };

  const handleDownloadOutput = () => {
    if (nodeResult?.output === undefined) return;
    downloadJson(nodeResult.output, `${label || node.data?.nodeType}-output.json`);
    onNotify?.({ type: 'info', title: 'Downloaded', message: 'Output saved as JSON.' });
  };

  const needsCompareValue =
    config.operator !== 'isEmpty' && config.operator !== 'isNotEmpty';

  return (
    <aside className={`ff-config-panel ${isOpen ? 'open' : ''}`} aria-label="Configuration Panel">
      <div className="ff-panel-header">
        <span className="ff-panel-title">
          <SlidersHorizontal size={14} style={{ color: 'var(--accent-primary)' }} />
          Configuration
        </span>
        {node && (
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onClose}
            aria-label="Close configuration panel"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {!node ? (
        <div className="ff-config-empty">
          <div className="ff-config-empty-icon">
            <SlidersHorizontal size={20} />
          </div>
          <h4>No Node Selected</h4>
          <p>Click any node on the canvas to inspect its settings, preview data, and configure behavior.</p>
        </div>
      ) : (
        <>
          <div className="ff-config-body">
            {/* Node Identity */}
            <div className="ff-node-badge-card">
              <div className={`ff-palette-icon cat-${def.category}`}>
                <NodeIcon name={def.icon} size={16} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{def.label} Node</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  {def.description}
                </div>
              </div>
            </div>

            {/* Title */}
            <div className="ff-field">
              <label htmlFor="cfg-node-title">Node Title</label>
              <input
                id="cfg-node-title"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={def.label}
              />
            </div>

            {/* Type-specific settings */}
            {node.data?.nodeType === 'start' && (
              <>
                <div className="ff-field">
                  <label htmlFor="cfg-start-mode">Initial Payload</label>
                  <select
                    id="cfg-start-mode"
                    value={config.dataMode || 'none'}
                    onChange={(e) => updateField('dataMode', e.target.value)}
                  >
                    <option value="none">None (empty trigger)</option>
                    <option value="text">Text string</option>
                    <option value="json">JSON payload</option>
                  </select>
                </div>
                {config.dataMode && config.dataMode !== 'none' && (
                  <div className="ff-field">
                    <label htmlFor="cfg-start-data">
                      {config.dataMode === 'json' ? 'Initial JSON' : 'Initial Text'}
                    </label>
                    <textarea
                      id="cfg-start-data"
                      className={config.dataMode === 'json' ? 'mono' : ''}
                      value={config.initialData || ''}
                      onChange={(e) => updateField('initialData', e.target.value)}
                      placeholder={
                        config.dataMode === 'json' ? '{\n  "user": "Alex"\n}' : 'Enter initial text...'
                      }
                    />
                  </div>
                )}
              </>
            )}

            {node.data?.nodeType === 'input' && (
              <>
                <div className="ff-field">
                  <label htmlFor="cfg-input-type">Data Type</label>
                  <select
                    id="cfg-input-type"
                    value={config.valueType || 'text'}
                    onChange={(e) => updateField('valueType', e.target.value)}
                  >
                    {INPUT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {config.valueType === 'boolean' ? (
                  <label className="ff-checkbox-row">
                    <input
                      type="checkbox"
                      checked={Boolean(config.booleanValue)}
                      onChange={(e) => updateField('booleanValue', e.target.checked)}
                    />
                    Value is {config.booleanValue ? 'TRUE' : 'FALSE'}
                  </label>
                ) : (
                  <div className="ff-field">
                    <label htmlFor="cfg-input-value">Value</label>
                    {config.valueType === 'json' || config.valueType === 'array' ? (
                      <textarea
                        id="cfg-input-value"
                        className="mono"
                        rows={5}
                        value={config.value ?? ''}
                        onChange={(e) => updateField('value', e.target.value)}
                        placeholder={
                          config.valueType === 'array'
                            ? '[10, 20, 30]'
                            : '{\n  "key": "value"\n}'
                        }
                      />
                    ) : (
                      <input
                        id="cfg-input-value"
                        type={config.valueType === 'number' ? 'number' : 'text'}
                        value={config.value ?? ''}
                        onChange={(e) => updateField('value', e.target.value)}
                        placeholder={config.valueType === 'number' ? '42' : 'Enter text...'}
                      />
                    )}
                  </div>
                )}

                <label className="ff-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(config.useUpstreamIfPresent)}
                    onChange={(e) => updateField('useUpstreamIfPresent', e.target.checked)}
                  />
                  Prefer upstream payload if available
                </label>
              </>
            )}

            {node.data?.nodeType === 'transform' && (
              <>
                <div className="ff-field">
                  <label htmlFor="cfg-transform-op">Operation</label>
                  <select
                    id="cfg-transform-op"
                    value={config.operation || 'uppercase'}
                    onChange={(e) => updateField('operation', e.target.value)}
                  >
                    {TRANSFORM_OPERATIONS.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>
                </div>

                {config.operation === 'prefix' && (
                  <div className="ff-field">
                    <label htmlFor="cfg-transform-prefix">Prefix Text</label>
                    <input
                      id="cfg-transform-prefix"
                      type="text"
                      value={config.prefix ?? ''}
                      onChange={(e) => updateField('prefix', e.target.value)}
                    />
                  </div>
                )}

                {config.operation === 'suffix' && (
                  <div className="ff-field">
                    <label htmlFor="cfg-transform-suffix">Suffix Text</label>
                    <input
                      id="cfg-transform-suffix"
                      type="text"
                      value={config.suffix ?? ''}
                      onChange={(e) => updateField('suffix', e.target.value)}
                    />
                  </div>
                )}

                {config.operation === 'extractField' && (
                  <div className="ff-field">
                    <label htmlFor="cfg-transform-path">Field Path</label>
                    <input
                      id="cfg-transform-path"
                      className="mono"
                      type="text"
                      value={config.fieldPath ?? ''}
                      onChange={(e) => updateField('fieldPath', e.target.value)}
                      placeholder="user.profile.name"
                    />
                    <span className="ff-field-hint">Use dot notation for nested JSON keys.</span>
                  </div>
                )}

                {config.operation === 'mapObject' && (
                  <div className="ff-field">
                    <label htmlFor="cfg-transform-map">Key Rename Map (JSON)</label>
                    <textarea
                      id="cfg-transform-map"
                      className="mono"
                      rows={4}
                      value={config.mappingJson ?? '{}'}
                      onChange={(e) => updateField('mappingJson', e.target.value)}
                    />
                    <span className="ff-field-hint">Format: {`{"oldKey": "newKey"}`}</span>
                  </div>
                )}

                {config.operation === 'formatData' && (
                  <>
                    <div className="ff-field">
                      <label htmlFor="cfg-transform-tpl">Format Template</label>
                      <input
                        id="cfg-transform-tpl"
                        className="mono"
                        type="text"
                        value={config.formatTemplate ?? '{{value}}'}
                        onChange={(e) => updateField('formatTemplate', e.target.value)}
                      />
                      <span className="ff-field-hint">Use {`{{value}}`} or {`{{field}}`}.</span>
                    </div>
                    <label className="ff-checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(config.prettyJson)}
                        onChange={(e) => updateField('prettyJson', e.target.checked)}
                      />
                      Pretty-print JSON objects
                    </label>
                  </>
                )}
              </>
            )}

            {(node.data?.nodeType === 'filter' || node.data?.nodeType === 'condition') && (
              <>
                {node.data?.nodeType === 'condition' && (
                  <label className="ff-checkbox-row">
                    <input
                      type="checkbox"
                      checked={Boolean(config.booleanMode)}
                      onChange={(e) => updateField('booleanMode', e.target.checked)}
                    />
                    Direct boolean truthiness evaluation
                  </label>
                )}

                <div className="ff-field">
                  <label htmlFor="cfg-cond-path">Field Path (optional)</label>
                  <input
                    id="cfg-cond-path"
                    className="mono"
                    type="text"
                    value={config.fieldPath ?? ''}
                    onChange={(e) => updateField('fieldPath', e.target.value)}
                    placeholder="e.g. score or user.age"
                  />
                </div>

                {!(node.data?.nodeType === 'condition' && config.booleanMode) && (
                  <>
                    <div className="ff-field">
                      <label htmlFor="cfg-cond-op">Operator</label>
                      <select
                        id="cfg-cond-op"
                        value={config.operator || 'equals'}
                        onChange={(e) => updateField('operator', e.target.value)}
                      >
                        {COMPARISON_OPERATORS.map((op) => (
                          <option key={op.value} value={op.value}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {needsCompareValue && (
                      <div className="ff-field">
                        <label htmlFor="cfg-cond-val">Compare Value</label>
                        <input
                          id="cfg-cond-val"
                          type="text"
                          value={config.compareValue ?? ''}
                          onChange={(e) => updateField('compareValue', e.target.value)}
                          placeholder="Target value..."
                        />
                      </div>
                    )}

                    <label className="ff-checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(config.caseSensitive)}
                        onChange={(e) => updateField('caseSensitive', e.target.checked)}
                      />
                      Case-sensitive string comparison
                    </label>
                  </>
                )}
              </>
            )}

            {node.data?.nodeType === 'delay' && (
              <div className="ff-field">
                <label htmlFor="cfg-delay-ms">
                  <span>Delay Duration (ms)</span>
                  <span className="ff-field-hint">{((Number(config.delayMs) || 0) / 1000).toFixed(2)}s</span>
                </label>
                <input
                  id="cfg-delay-ms"
                  type="number"
                  min={0}
                  max={30000}
                  step={100}
                  value={config.delayMs ?? 500}
                  onChange={(e) => updateField('delayMs', Number(e.target.value))}
                />
                <span className="ff-field-hint">Supports live cancellation via Stop button (max 30s).</span>
              </div>
            )}

            {node.data?.nodeType === 'output' && (
              <>
                <div className="ff-field">
                  <label htmlFor="cfg-out-label">Output Label</label>
                  <input
                    id="cfg-out-label"
                    type="text"
                    value={config.outputLabel ?? 'Final Output'}
                    onChange={(e) => updateField('outputLabel', e.target.value)}
                  />
                </div>
                <div className="ff-field">
                  <label htmlFor="cfg-out-mode">Display Mode</label>
                  <select
                    id="cfg-out-mode"
                    value={config.displayMode || 'auto'}
                    onChange={(e) => updateField('displayMode', e.target.value)}
                  >
                    <option value="auto">Auto detect</option>
                    <option value="text">Text</option>
                    <option value="json">JSON</option>
                    <option value="array">Array</option>
                  </select>
                </div>
                {nodeResult?.output !== undefined && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="ff-btn ff-btn-secondary ff-btn-sm"
                      onClick={handleCopyOutput}
                      style={{ flex: 1 }}
                    >
                      <Copy size={12} /> Copy Result
                    </button>
                    <button
                      type="button"
                      className="ff-btn ff-btn-secondary ff-btn-sm"
                      onClick={handleDownloadOutput}
                      style={{ flex: 1 }}
                    >
                      <Download size={12} /> Download JSON
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Validation Messages */}
            {validationErrors.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {validationErrors.map((err, i) => (
                  <div key={i} className="ff-field-error">
                    <AlertCircle size={12} />
                    <span>{err}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Input / Output Previews */}
            <div className="ff-preview-box">
              <div className="ff-preview-header">
                <span>Input Preview</span>
              </div>
              <pre className="ff-preview-content">
                {nodeResult?.input !== undefined ? formatValue(nodeResult.input) : 'Run workflow to inspect input data.'}
              </pre>
            </div>

            <div className="ff-preview-box">
              <div className="ff-preview-header">
                <span>Output Preview</span>
                {nodeResult?.branch && (
                  <span className={`ff-badge ${nodeResult.branch === 'true' ? 'success' : 'warn'}`}>
                    Branch: {nodeResult.branch}
                  </span>
                )}
              </div>
              <pre className="ff-preview-content">
                {nodeResult?.output !== undefined ? formatValue(nodeResult.output) : 'Run workflow to inspect output data.'}
              </pre>
            </div>
          </div>

          <div className="ff-config-footer">
            <button
              type="button"
              className="ff-btn ff-btn-danger ff-btn-sm"
              onClick={() => onDelete(node.id)}
              title="Delete node"
              id="btn-config-delete"
            >
              <Trash2 size={13} />
              Delete
            </button>
            <button
              type="button"
              className="ff-btn ff-btn-primary ff-btn-sm"
              onClick={handleApply}
              id="btn-config-apply"
            >
              <Check size={13} />
              Apply Settings
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
