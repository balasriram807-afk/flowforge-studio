// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import {
  Undo2,
  Redo2,
  Save,
  Upload,
  Download,
  Play,
  Square,
  Settings,
  Sun,
  Moon,
  FolderOpen,
  HelpCircle,
  PanelLeft,
} from 'lucide-react';

export function TopToolbar({
  workflowName,
  onRenameWorkflow,
  isDirty,
  canUndo,
  canRedo,
  isRunning,
  theme,
  onUndo,
  onRedo,
  onSave,
  onImport,
  onExport,
  onRun,
  onStop,
  onOpenWorkflows,
  onOpenSettings,
  onOpenHelp,
  onToggleTheme,
  onToggleSidebar,
}) {
  return (
    <header className="ff-toolbar">
      {/* Left: Brand + Workflow title */}
      <div className="ff-toolbar-group" style={{ flex: 1 }}>
        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon ff-mobile-toggle"
          onClick={onToggleSidebar}
          title="Toggle node library"
          aria-label="Toggle node library"
        >
          <PanelLeft size={17} />
        </button>

        <div className="ff-brand">
          <div className="ff-brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <path
                d="M7 10H15L19 22H25"
                stroke="var(--accent-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15 22H10"
                stroke="var(--accent-secondary)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="7" cy="10" r="3" fill="var(--accent-secondary)" />
              <circle cx="25" cy="22" r="3" fill="var(--accent-primary)" />
              <circle cx="10" cy="22" r="2.5" fill="var(--accent-highlight)" />
            </svg>
          </div>
          <div className="ff-brand-text">
            <span className="ff-brand-name">FlowForge</span>
            <span className="ff-brand-tag">Design. Connect. Execute.</span>
          </div>
        </div>

        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-sm"
          onClick={onOpenWorkflows}
          title="Manage workflows"
          id="btn-open-workflows"
        >
          <FolderOpen size={14} />
          <span className="ff-btn-label-hide-md">Workflows</span>
        </button>

        <div className="ff-wf-title-wrap">
          <input
            type="text"
            className="ff-wf-title-input"
            value={workflowName}
            onChange={(e) => onRenameWorkflow(e.target.value)}
            aria-label="Workflow name"
            title="Click to rename workflow"
            id="workflow-name-input"
          />
          <span className={`ff-save-badge ${isDirty ? 'dirty' : 'saved'}`} id="save-status-badge">
            <span className="ff-save-dot" />
            {isDirty ? 'Unsaved' : 'Saved'}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="ff-toolbar-group">
        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          id="btn-undo"
        >
          <Undo2 size={15} />
        </button>
        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          id="btn-redo"
        >
          <Redo2 size={15} />
        </button>

        <div className="ff-toolbar-divider" />

        <button
          type="button"
          className="ff-btn ff-btn-secondary"
          onClick={onSave}
          title="Save workflow (Ctrl+S)"
          id="btn-save"
        >
          <Save size={14} />
          <span className="ff-btn-label-hide-md">Save</span>
        </button>

        <button
          type="button"
          className="ff-btn ff-btn-ghost"
          onClick={onImport}
          title="Import JSON workflow"
          id="btn-import"
        >
          <Upload size={14} />
          <span className="ff-btn-label-hide-md">Import</span>
        </button>

        <button
          type="button"
          className="ff-btn ff-btn-ghost"
          onClick={onExport}
          title="Export JSON workflow"
          id="btn-export"
        >
          <Download size={14} />
          <span className="ff-btn-label-hide-md">Export</span>
        </button>

        <div className="ff-toolbar-divider" />

        {isRunning ? (
          <button
            type="button"
            className="ff-btn ff-btn-danger"
            onClick={onStop}
            title="Stop execution"
            id="btn-stop"
          >
            <Square size={13} fill="currentColor" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="button"
            className="ff-btn ff-btn-run"
            onClick={onRun}
            title="Run workflow (Ctrl+Enter)"
            id="btn-run"
          >
            <Play size={14} fill="currentColor" />
            <span>Run</span>
          </button>
        )}

        <div className="ff-toolbar-divider" />

        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon"
          onClick={onOpenHelp}
          title="Help & shortcuts"
          aria-label="Help and shortcuts"
          id="btn-help"
        >
          <HelpCircle size={15} />
        </button>

        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Settings"
          id="btn-settings"
        >
          <Settings size={15} />
        </button>

        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-icon"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-label="Toggle theme"
          id="btn-theme-toggle"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
