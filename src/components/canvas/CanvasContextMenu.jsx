// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { Copy, Trash2, Play, SlidersHorizontal, Plus, Maximize } from 'lucide-react';
import { NODE_DEFINITION_LIST } from '../../data/nodeDefinitions';

export function CanvasContextMenu({
  menu,
  onClose,
  onConfigureNode,
  onDuplicateNode,
  onDeleteNode,
  onDeleteEdge,
  onAddNodeAt,
  onFitView,
  onRunWorkflow,
}) {
  if (!menu) return null;

  const { x, y, type, targetId } = menu;
  const style = {
    left: Math.min(x, window.innerWidth - 210),
    top: Math.min(y, window.innerHeight - 280),
  };

  return (
    <div
      className="ff-context-menu"
      style={style}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {type === 'node' && (
        <>
          <div className="ff-context-header">Node Actions</div>
          <button
            type="button"
            className="ff-context-item"
            onClick={() => {
              onConfigureNode(targetId);
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <SlidersHorizontal size={13} />
              Configure
            </span>
          </button>
          <button
            type="button"
            className="ff-context-item"
            onClick={() => {
              onDuplicateNode(targetId);
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <Copy size={13} />
              Duplicate
            </span>
            <span className="ff-context-shortcut">Ctrl+D</span>
          </button>
          <div className="ff-context-divider" />
          <button
            type="button"
            className="ff-context-item danger"
            onClick={() => {
              onDeleteNode(targetId);
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <Trash2 size={13} />
              Delete Node
            </span>
            <span className="ff-context-shortcut">Del</span>
          </button>
        </>
      )}

      {type === 'edge' && (
        <>
          <div className="ff-context-header">Connection</div>
          <button
            type="button"
            className="ff-context-item danger"
            onClick={() => {
              onDeleteEdge(targetId);
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <Trash2 size={13} />
              Delete Connection
            </span>
            <span className="ff-context-shortcut">Del</span>
          </button>
        </>
      )}

      {type === 'pane' && (
        <>
          <div className="ff-context-header">Add Node</div>
          {NODE_DEFINITION_LIST.map((def) => (
            <button
              key={def.type}
              type="button"
              className="ff-context-item"
              onClick={() => {
                onAddNodeAt(def.type, menu.flowPosition);
                onClose();
              }}
            >
              <span className="ff-context-item-left">
                <Plus size={13} />
                {def.label}
              </span>
            </button>
          ))}
          <div className="ff-context-divider" />
          <button
            type="button"
            className="ff-context-item"
            onClick={() => {
              onFitView();
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <Maximize size={13} />
              Fit View
            </span>
          </button>
          <button
            type="button"
            className="ff-context-item"
            onClick={() => {
              onRunWorkflow();
              onClose();
            }}
          >
            <span className="ff-context-item-left">
              <Play size={13} />
              Run Workflow
            </span>
            <span className="ff-context-shortcut">Ctrl+↵</span>
          </button>
        </>
      )}
    </div>
  );
}
