// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { HelpCircle, X, Keyboard, Sparkles, Workflow, Settings, Play, Save, AlertCircle } from 'lucide-react';

const SHORTCUTS = [
  { label: 'Save Workflow', keys: 'Ctrl + S' },
  { label: 'Run Workflow', keys: 'Ctrl + Enter' },
  { label: 'Undo Change', keys: 'Ctrl + Z' },
  { label: 'Redo Change', keys: 'Ctrl + Shift + Z' },
  { label: 'Duplicate Node', keys: 'Ctrl + D' },
  { label: 'Delete Selected', keys: 'Delete' },
];

const NODE_GUIDE = [
  ['Start', 'Begins the workflow and provides the initial payload.'],
  ['Input', 'Supplies text, numbers, booleans, JSON, or array data.'],
  ['Transform', 'Changes data, such as converting text to uppercase or modifying values.'],
  ['Filter', 'Checks data against a comparison rule or filters array items.'],
  ['Condition', 'Routes workflow data through True or False branches.'],
  ['Delay', 'Pauses execution for the configured number of milliseconds.'],
  ['Output', 'Displays the final result of the workflow.'],
];

export function HelpModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="ff-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="FlowForge user guide">
      <div className="ff-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ff-modal-header">
          <h3 className="ff-modal-title">
            <HelpCircle size={17} style={{ color: 'var(--accent-primary)' }} />
            FlowForge User Guide
          </h3>
          <button
            type="button"
            className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon"
            onClick={onClose}
            aria-label="Close guide"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ff-modal-body">
          <section>
            <h4 className="ff-guide-heading">
              <Sparkles size={14} style={{ color: 'var(--accent-highlight)' }} />
              What is FlowForge?
            </h4>
            <p className="ff-guide-text">
              FlowForge is a visual workflow automation studio. Build a flow by placing nodes on the canvas,
              connecting them, configuring their behavior, and running data through the workflow.
            </p>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <Workflow size={14} style={{ color: 'var(--accent-secondary)' }} />
              Quick Start
            </h4>
            <ol className="ff-guide-list">
              <li>Drag a <strong>Start</strong> node from the Node Library onto the canvas.</li>
              <li>Add the nodes you need, such as Input, Transform, Filter, Condition, or Output.</li>
              <li>Connect a node's right-side output handle to the next node's left-side input handle.</li>
              <li>Click a node to open its configuration panel on the right.</li>
              <li>Change its settings and click <strong>Apply Settings</strong>.</li>
              <li>Click <strong>Run</strong> or press <span className="ff-kbd">Ctrl + Enter</span>.</li>
              <li>Review the Logs, Output, and Errors tabs in the Execution Console below the canvas.</li>
            </ol>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <Settings size={14} style={{ color: 'var(--accent-primary)' }} />
              Node Reference
            </h4>
            <div className="ff-guide-node-list">
              {NODE_GUIDE.map(([name, description]) => (
                <div className="ff-guide-node" key={name}>
                  <strong>{name}</strong>
                  <span>{description}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <Play size={14} style={{ color: 'var(--accent-success)' }} />
              Run & Debug
            </h4>
            <ul className="ff-guide-list">
              <li>A green Completed status means the workflow execution finished.</li>
              <li>Open <strong>Logs</strong> to see individual node execution details.</li>
              <li>Open <strong>Output</strong> to inspect or copy the final result, or download it as JSON.</li>
              <li>Open <strong>Errors</strong> if a node fails; check its configuration and incoming connection.</li>
              <li>A node preview showing <code>null</code> may mean the current operation produced no value or its input/configuration needs review.</li>
            </ul>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <Save size={14} style={{ color: 'var(--accent-secondary)' }} />
              Save, Import & Export
            </h4>
            <p className="ff-guide-text">
              Use <strong>Save</strong> to save your workflow. Workflows are stored locally in this browser.
              Use <strong>Export</strong> to download a JSON backup or share it, and <strong>Import</strong> to load a workflow JSON file.
              Keep an exported backup if you plan to clear browser data or move to another browser/device.
            </p>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <AlertCircle size={14} style={{ color: 'var(--accent-highlight)' }} />
              Troubleshooting
            </h4>
            <ul className="ff-guide-list">
              <li>If a node does not run, confirm it is connected to the workflow's Start path.</li>
              <li>If output is blank or <code>null</code>, inspect the node previews and configuration from upstream to downstream.</li>
              <li>If a connection is rejected, check that the source and target handles are compatible and the connection does not create a cycle.</li>
              <li>If a workflow is missing after browser data was cleared, restore it using an exported JSON backup.</li>
            </ul>
          </section>

          <section>
            <h4 className="ff-guide-heading">
              <Keyboard size={14} style={{ color: 'var(--accent-secondary)' }} />
              Keyboard Shortcuts
            </h4>
            <div className="ff-shortcut-list">
              {SHORTCUTS.map((sc) => (
                <div key={sc.label} className="ff-shortcut-item">
                  <span style={{ color: 'var(--text-secondary)' }}>{sc.label}</span>
                  <span className="ff-kbd">{sc.keys}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="ff-modal-footer">
          <button type="button" className="ff-btn ff-btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
