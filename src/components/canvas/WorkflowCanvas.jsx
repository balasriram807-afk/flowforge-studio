// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, Workflow, Activity, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { FlowNode } from '../nodes/FlowNode';
import { CanvasContextMenu } from './CanvasContextMenu';
import { formatDuration } from '../../utils/format';

const NODE_TYPES = {
  flowNode: FlowNode,
};

export function WorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  isValidConnection,
  onDropNode,
  onNodeSelect,
  onNodeContextConfigure,
  onDuplicateNode,
  onDeleteNode,
  onDeleteEdge,
  onAddNodeAt,
  onResetToSample,
  onRunWorkflow,
  onPaneClick,
  settings,
  executionStatus,
  executionDuration,
  edgeStatuses,
}) {
  const wrapperRef = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  const styledEdges = useMemo(() => {
    return edges.map((edge) => {
      const execState = edgeStatuses?.[edge.id];
      const classes = [];
      if (edge.sourceHandle === 'true') classes.push('ff-edge-true');
      if (edge.sourceHandle === 'false') classes.push('ff-edge-false');
      if (execState === 'active') classes.push('ff-edge-active');
      if (execState === 'skipped') classes.push('ff-edge-skipped');
      return {
        ...edge,
        type: 'smoothstep',
        animated: execState === 'active' || (settings.animatedEdges && execState !== 'skipped'),
        className: classes.join(' '),
      };
    });
  }, [edges, edgeStatuses, settings.animatedEdges]);

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData('application/flowforge-node');
      if (!nodeType || !rfInstance) return;
      const position = rfInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      onDropNode(nodeType, position);
    },
    [rfInstance, onDropNode]
  );

  const handleNodeContextMenu = useCallback((event, node) => {
    event.preventDefault();
    setContextMenu({
      type: 'node',
      targetId: node.id,
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const handleEdgeContextMenu = useCallback((event, edge) => {
    event.preventDefault();
    setContextMenu({
      type: 'edge',
      targetId: edge.id,
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const handlePaneContextMenu = useCallback(
    (event) => {
      event.preventDefault();
      const flowPosition = rfInstance
        ? rfInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY })
        : { x: 240, y: 200 };
      setContextMenu({
        type: 'pane',
        x: event.clientX,
        y: event.clientY,
        flowPosition,
      });
    },
    [rfInstance]
  );

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const statusPillIcon = () => {
    if (executionStatus === 'running') return <Loader2 size={12} className="spin" />;
    if (executionStatus === 'completed') return <CheckCircle2 size={12} />;
    if (executionStatus === 'failed') return <AlertCircle size={12} />;
    return <Activity size={12} />;
  };

  return (
    <div
      className="ff-canvas-wrap"
      ref={wrapperRef}
      onClick={closeContextMenu}
    >
      {/* Floating status pills */}
      <div className="ff-canvas-stats">
        <div className="ff-stat-pill">
          <strong>{nodes.length}</strong> nodes · <strong>{edges.length}</strong> edges
        </div>
        {executionStatus && executionStatus !== 'idle' && (
          <div className={`ff-stat-pill ${executionStatus}`}>
            {statusPillIcon()}
            <span style={{ textTransform: 'capitalize' }}>{executionStatus}</span>
            {executionDuration != null && (
              <span>· {formatDuration(executionDuration)}</span>
            )}
          </div>
        )}
      </div>

      {nodes.length === 0 && (
        <div className="ff-canvas-empty">
          <div className="ff-canvas-empty-card">
            <Workflow size={28} style={{ color: 'var(--accent-primary)' }} />
            <h3>Your workflow canvas is empty</h3>
            <p>
              Drag nodes from the left library, right-click anywhere on the canvas to insert a
              node, or load a ready-to-run sample workflow.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              <button
                type="button"
                className="ff-btn ff-btn-primary"
                onClick={() => onAddNodeAt('start', { x: 180, y: 180 })}
              >
                <Plus size={14} />
                Add Start Node
              </button>
              <button
                type="button"
                className="ff-btn ff-btn-secondary"
                onClick={onResetToSample}
              >
                Load Sample
              </button>
            </div>
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={styledEdges}
        nodeTypes={NODE_TYPES}
        onInit={setRfInstance}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onNodeClick={(_, node) => {
          closeContextMenu();
          onNodeSelect(node.id);
        }}
        onPaneClick={() => {
          closeContextMenu();
          onPaneClick?.();
        }}
        onNodeContextMenu={handleNodeContextMenu}
        onEdgeContextMenu={handleEdgeContextMenu}
        onPaneContextMenu={handlePaneContextMenu}
        snapToGrid={settings.snapToGrid}
        snapGrid={[16, 16]}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode={null}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="var(--canvas-dot)"
        />
        <Controls showInteractive={false} />
        {settings.showMiniMap && (
          <MiniMap
            zoomable
            pannable
            nodeColor={(node) => {
              const t = node.data?.nodeType;
              if (t === 'start' || t === 'output') return '#34D399';
              if (t === 'condition' || t === 'filter') return '#C9A66B';
              if (t === 'input') return '#60A5FA';
              return '#7C6AF2';
            }}
            maskColor="rgba(10, 11, 20, 0.55)"
          />
        )}
      </ReactFlow>

      <CanvasContextMenu
        menu={contextMenu}
        onClose={closeContextMenu}
        onConfigureNode={onNodeContextConfigure}
        onDuplicateNode={onDuplicateNode}
        onDeleteNode={onDeleteNode}
        onDeleteEdge={onDeleteEdge}
        onAddNodeAt={onAddNodeAt}
        onFitView={() => rfInstance?.fitView({ padding: 0.2, duration: 300 })}
        onRunWorkflow={onRunWorkflow}
      />
    </div>
  );
}
