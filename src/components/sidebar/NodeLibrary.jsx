// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useMemo, useState } from 'react';
import { Search, X, Layers, Sparkles, GripVertical } from 'lucide-react';
import { NODE_CATEGORIES, NODE_DEFINITION_LIST } from '../../data/nodeDefinitions';
import { NodeIcon } from '../common/NodeIcon';

export function NodeLibrary({ isOpen, onClose, onQuickAddNode }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NODE_DEFINITION_LIST.filter((node) => {
      const catMatch = category === 'all' || node.category === category;
      const textMatch =
        !q ||
        node.label.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q) ||
        node.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [search, category]);

  const handleDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/flowforge-node', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className={`ff-sidebar ${isOpen ? 'open' : ''}`} aria-label="Node Library">
      <div className="ff-panel-header">
        <span className="ff-panel-title">
          <Layers size={14} style={{ color: 'var(--accent-primary)' }} />
          Node Library
        </span>
        <button
          type="button"
          className="ff-btn ff-btn-ghost ff-btn-sm ff-btn-icon ff-mobile-toggle"
          onClick={onClose}
          aria-label="Close node library"
        >
          <X size={14} />
        </button>
      </div>

      <div className="ff-sidebar-search">
        <div className="ff-search-box">
          <Search size={13} className="ff-search-icon" />
          <input
            type="text"
            className="ff-search-input"
            placeholder="Search nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search nodes"
            id="node-library-search"
          />
          {search && (
            <button
              type="button"
              className="ff-search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="ff-category-chips" role="tablist" aria-label="Node categories">
        {NODE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`ff-chip ${category === cat.id ? 'active' : ''}`}
            onClick={() => setCategory(cat.id)}
            role="tab"
            aria-selected={category === cat.id}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="ff-node-list">
        {filteredNodes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)' }}>
            No nodes match "{search}".
          </div>
        ) : (
          filteredNodes.map((def) => (
            <div
              key={def.type}
              className="ff-palette-card"
              draggable
              onDragStart={(e) => handleDragStart(e, def.type)}
              onDoubleClick={() => onQuickAddNode?.(def.type)}
              title="Drag onto canvas or double-click to add"
              data-node-type={def.type}
            >
              <div className={`ff-palette-icon cat-${def.category}`}>
                <NodeIcon name={def.icon} size={15} />
              </div>
              <div className="ff-palette-info">
                <div className="ff-palette-top">
                  <span className="ff-palette-name">{def.label}</span>
                  <span className="ff-palette-cat">{def.category}</span>
                </div>
                <div className="ff-palette-desc">{def.description}</div>
              </div>
              <GripVertical size={13} style={{ color: 'var(--text-muted)', marginTop: 2, flexShrink: 0 }} />
            </div>
          ))
        )}
      </div>

      <div className="ff-sidebar-footer">
        <div className="ff-sidebar-hint">
          <Sparkles size={12} style={{ color: 'var(--accent-highlight)', flexShrink: 0 }} />
          Drag onto canvas or double-click to insert.
        </div>
      </div>
    </aside>
  );
}
