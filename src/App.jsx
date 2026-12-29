// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react';

import { TopToolbar } from './components/toolbar/TopToolbar';
import { NodeLibrary } from './components/sidebar/NodeLibrary';
import { WorkflowCanvas } from './components/canvas/WorkflowCanvas';
import { ConfigPanel } from './components/configuration/ConfigPanel';
import { ExecutionConsole } from './components/console/ExecutionConsole';
import { WorkflowManagerModal } from './components/modals/WorkflowManagerModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { HelpModal } from './components/modals/HelpModal';
import { ToastContainer } from './components/common/ToastContainer';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { OwnershipBar } from './components/common/OwnershipBar';

import { getNodeDefinition } from './data/nodeDefinitions';
import { createSampleWorkflows } from './data/sampleWorkflows';
import { executeWorkflow } from './engine/executor';
import { validateConnection } from './engine/validator';
import { useHistory } from './hooks/useHistory';
import { useToast } from './hooks/useToast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { generateId } from './utils/format';
import { exportWorkflowFile, readWorkflowFile } from './utils/fileIO';
import {
  loadWorkflows,
  saveWorkflows,
  loadActiveWorkflowId,
  saveActiveWorkflowId,
  loadSettings,
  saveSettings,
  loadTheme,
  saveTheme,
} from './utils/storage';

function stripRuntimeFields(nodes) {
  return nodes.map((n) => ({
    ...n,
    data: {
      nodeType: n.data.nodeType,
      label: n.data.label,
      config: { ...(n.data.config || {}) },
    },
  }));
}

function getInitialWorkflows() {
  const stored = loadWorkflows();
  if (stored && stored.length > 0) return stored;
  const samples = createSampleWorkflows();
  saveWorkflows(samples);
  return samples;
}

export default function App() {
  const [theme, setTheme] = useState(() => loadTheme());
  const [settings, setSettings] = useState(() => loadSettings());
  const [workflows, setWorkflows] = useState(() => getInitialWorkflows());
  const [activeWorkflowId, setActiveWorkflowId] = useState(() => {
    const initial = getInitialWorkflows();
    const savedId = loadActiveWorkflowId();
    return initial.some((w) => w.id === savedId) ? savedId : initial[0]?.id;
  });

  const activeWorkflow = useMemo(
    () => workflows.find((w) => w.id === activeWorkflowId) || workflows[0],
    [workflows, activeWorkflowId]
  );

  const [workflowName, setWorkflowName] = useState(() => activeWorkflow?.name || 'Untitled Workflow');
  const [nodes, setNodes] = useState(() => activeWorkflow?.nodes || []);
  const [edges, setEdges] = useState(() => activeWorkflow?.edges || []);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  // Panels & modals
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [workflowModalOpen, setWorkflowModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [executionStatus, setExecutionStatus] = useState('idle');
  const [executionDuration, setExecutionDuration] = useState(null);
  const [logs, setLogs] = useState([]);
  const [outputs, setOutputs] = useState([]);
  const [errors, setErrors] = useState([]);
  const [nodeResults, setNodeResults] = useState({});
  const [edgeStatuses, setEdgeStatuses] = useState({});

  const abortRef = useRef(null);
  const fileInputRef = useRef(null);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);
  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  const { toasts, showToast, dismissToast } = useToast();
  const { canUndo, canRedo, pushHistory, undo, redo, clearHistory } = useHistory();

  // Apply theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Persist settings
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Persist workflows
  useEffect(() => {
    saveWorkflows(workflows);
  }, [workflows]);

  // Persist active workflow id
  useEffect(() => {
    saveActiveWorkflowId(activeWorkflowId);
  }, [activeWorkflowId]);

  const clearExecutionState = useCallback(() => {
    setExecutionStatus('idle');
    setExecutionDuration(null);
    setLogs([]);
    setOutputs([]);
    setErrors([]);
    setNodeResults({});
    setEdgeStatuses({});
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        data: {
          ...n.data,
          status: 'idle',
          error: null,
          durationMs: null,
          lastOutput: undefined,
          statusMessage: null,
        },
      }))
    );
  }, []);

  const persistCurrentWorkflow = useCallback(
    (overrideName, overrideNodes, overrideEdges, overrideStatus) => {
      const targetId = activeWorkflowId;
      const cleanNodes = stripRuntimeFields(overrideNodes ?? nodesRef.current);
      const nextEdges = overrideEdges ?? edgesRef.current;
      const nextName = (overrideName ?? workflowName).trim() || 'Untitled Workflow';

      const nextWorkflows = workflows.map((wf) =>
        wf.id === targetId
          ? {
              ...wf,
              name: nextName,
              nodes: cleanNodes,
              edges: nextEdges,
              status: overrideStatus ?? wf.status ?? 'Ready',
              updatedAt: new Date().toISOString(),
            }
          : wf
      );
      const stored = saveWorkflows(nextWorkflows);
      setWorkflows(nextWorkflows);
      setIsDirty(!stored);
      return stored;
    },
    [activeWorkflowId, workflowName, workflows]
  );

  // Auto-save debounce
  useEffect(() => {
    if (!isDirty || !settings.autoSave) return;
    const timer = window.setTimeout(() => {
      persistCurrentWorkflow();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isDirty, settings.autoSave, nodes, edges, workflowName, persistCurrentWorkflow]);

  const handleSave = useCallback(() => {
    const saved = persistCurrentWorkflow();
    showToast(saved
      ? { type: 'success', title: 'Workflow Saved', message: `"${workflowName}" saved to LocalStorage.` }
      : { type: 'error', title: 'Save Failed', message: 'LocalStorage could not save this workflow. Check browser storage space or privacy settings.' });
  }, [persistCurrentWorkflow, showToast, workflowName]);

  const loadWorkflowById = useCallback(
    (id) => {
      const wf = workflows.find((w) => w.id === id);
      if (!wf) return;
      if (isRunning) abortRef.current?.abort();
      setActiveWorkflowId(wf.id);
      setWorkflowName(wf.name);
      setNodes(wf.nodes || []);
      setEdges(wf.edges || []);
      setSelectedNodeId(null);
      setConfigOpen(false);
      setIsDirty(false);
      clearHistory();
      setExecutionStatus('idle');
      setExecutionDuration(null);
      setLogs([]);
      setOutputs([]);
      setErrors([]);
      setNodeResults({});
      setEdgeStatuses({});
      setWorkflowModalOpen(false);
    },
    [workflows, isRunning, clearHistory]
  );

  // React Flow handlers
  const handleNodesChange = useCallback((changes) => {
    const hasMeaningfulChange = changes.some(
      (c) => c.type === 'position' || c.type === 'remove'
    );
    setNodes((nds) => applyNodeChanges(changes, nds));
    if (hasMeaningfulChange) setIsDirty(true);
  }, []);

  const handleEdgesChange = useCallback((changes) => {
    const hasRemoval = changes.some((c) => c.type === 'remove');
    setEdges((eds) => applyEdgeChanges(changes, eds));
    if (hasRemoval) setIsDirty(true);
  }, []);

  const isValidConnection = useCallback(
    (connection) => validateConnection(connection, nodesRef.current, edgesRef.current).valid,
    []
  );

  const handleConnect = useCallback(
    (connection) => {
      const check = validateConnection(connection, nodesRef.current, edgesRef.current);
      if (!check.valid) {
        showToast({ type: 'warn', title: 'Invalid Connection', message: check.reason });
        return;
      }
      pushHistory(nodesRef.current, edgesRef.current);
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: generateId('edge'),
          },
          eds
        )
      );
      setIsDirty(true);
    },
    [pushHistory, showToast]
  );

  // Node CRUD
  const addNode = useCallback(
    (nodeType, position) => {
      const def = getNodeDefinition(nodeType);
      pushHistory(nodesRef.current, edgesRef.current);
      const newNode = {
        id: generateId(nodeType),
        type: 'flowNode',
        position: position || {
          x: 240 + Math.round(Math.random() * 160),
          y: 120 + Math.round(Math.random() * 160),
        },
        data: {
          nodeType: def.type,
          label: def.label,
          config: { ...def.defaultConfig },
          status: 'idle',
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(newNode.id);
      setConfigOpen(true);
      setIsDirty(true);
      setSidebarOpen(false);
    },
    [pushHistory]
  );

  const duplicateNode = useCallback(
    (nodeId) => {
      const target = nodesRef.current.find((n) => n.id === nodeId);
      if (!target) return;
      pushHistory(nodesRef.current, edgesRef.current);
      const copy = {
        ...target,
        id: generateId(target.data?.nodeType || 'node'),
        selected: true,
        position: {
          x: target.position.x + 36,
          y: target.position.y + 36,
        },
        data: {
          nodeType: target.data.nodeType,
          label: `${target.data.label} (Copy)`,
          config: { ...(target.data.config || {}) },
          status: 'idle',
        },
      };
      setNodes((nds) => [
        ...nds.map((n) => ({ ...n, selected: false })),
        copy,
      ]);
      setSelectedNodeId(copy.id);
      setIsDirty(true);
      showToast({ type: 'info', title: 'Node Duplicated', message: copy.data.label });
    },
    [pushHistory, showToast]
  );

  const deleteNode = useCallback(
    (nodeId) => {
      pushHistory(nodesRef.current, edgesRef.current);
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
        setConfigOpen(false);
      }
      setIsDirty(true);
    },
    [pushHistory, selectedNodeId]
  );

  const deleteEdge = useCallback(
    (edgeId) => {
      pushHistory(nodesRef.current, edgesRef.current);
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
      setIsDirty(true);
    },
    [pushHistory]
  );

  const deleteSelected = useCallback(() => {
    const selectedNodes = nodesRef.current.filter((n) => n.selected);
    const selectedEdges = edgesRef.current.filter((e) => e.selected);
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      if (selectedNodeId) deleteNode(selectedNodeId);
      return;
    }
    pushHistory(nodesRef.current, edgesRef.current);
    const delNodeIds = new Set(selectedNodes.map((n) => n.id));
    const delEdgeIds = new Set(selectedEdges.map((e) => e.id));
    setNodes((nds) => nds.filter((n) => !delNodeIds.has(n.id)));
    setEdges((eds) =>
      eds.filter(
        (e) => !delEdgeIds.has(e.id) && !delNodeIds.has(e.source) && !delNodeIds.has(e.target)
      )
    );
    if (selectedNodeId && delNodeIds.has(selectedNodeId)) {
      setSelectedNodeId(null);
      setConfigOpen(false);
    }
    setIsDirty(true);
  }, [pushHistory, selectedNodeId, deleteNode]);

  const applyNodeConfig = useCallback(
    (nodeId, { label, config }) => {
      pushHistory(nodesRef.current, edgesRef.current);
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                data: {
                  ...n.data,
                  label,
                  config: { ...config },
                },
              }
            : n
        )
      );
      setIsDirty(true);
      showToast({ type: 'success', title: 'Settings Applied', message: `Updated "${label}".` });
    },
    [pushHistory, showToast]
  );

  // Undo / Redo
  const handleUndo = useCallback(() => {
    const snap = undo(nodesRef.current, edgesRef.current);
    if (!snap) return;
    setNodes(snap.nodes);
    setEdges(snap.edges);
    setIsDirty(true);
  }, [undo]);

  const handleRedo = useCallback(() => {
    const snap = redo(nodesRef.current, edgesRef.current);
    if (!snap) return;
    setNodes(snap.nodes);
    setEdges(snap.edges);
    setIsDirty(true);
  }, [redo]);

  // Execute workflow
  const handleRun = useCallback(async () => {
    if (isRunning) return;
    const controller = new AbortController();
    abortRef.current = controller;

    setIsRunning(true);
    setExecutionStatus('running');
    setExecutionDuration(null);
    setLogs([]);
    setOutputs([]);
    setErrors([]);
    setNodeResults({});
    setEdgeStatuses({});

    try {
      const result = await executeWorkflow({
        nodes: nodesRef.current,
        edges: edgesRef.current,
        maxSteps: settings.maxSteps,
        signal: controller.signal,
        onNodeStatus: (nodeId, status, extra = {}) => {
          setNodes((nds) =>
            nds.map((n) =>
              n.id === nodeId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      status,
                      error: extra.error !== undefined ? extra.error : n.data.error,
                      durationMs: extra.durationMs !== undefined ? extra.durationMs : n.data.durationMs,
                      lastOutput: extra.output !== undefined ? extra.output : n.data.lastOutput,
                      statusMessage: extra.statusMessage !== undefined ? extra.statusMessage : null,
                    },
                  }
                : n
            )
          );
          if (extra.output !== undefined || extra.input !== undefined) {
            setNodeResults((prev) => ({
              ...prev,
              [nodeId]: {
                ...(prev[nodeId] || {}),
                input: extra.input !== undefined ? extra.input : prev[nodeId]?.input,
                output: extra.output !== undefined ? extra.output : prev[nodeId]?.output,
              },
            }));
          }
        },
        onEdgeStatus: (edgeId, status) => {
          setEdgeStatuses((prev) => ({ ...prev, [edgeId]: status }));
        },
        onLog: (entry) => {
          setLogs((prev) => [...prev, entry]);
          if (entry.level === 'error') {
            setErrors((prev) => [...prev, entry]);
          }
        },
        onOutput: (entry) => {
          setOutputs((prev) => [...prev, entry]);
        },
      });

      setExecutionStatus(result.status);
      setExecutionDuration(result.durationMs);
      setNodeResults(result.nodeResults);

      const wfStatusLabel =
        result.status === 'completed'
          ? 'Completed'
          : result.status === 'failed'
          ? 'Failed'
          : 'Stopped';
      persistCurrentWorkflow(undefined, undefined, undefined, wfStatusLabel);

      if (result.status === 'completed') {
        showToast({
          type: 'success',
          title: 'Execution Completed',
          message: `Finished in ${Math.round(result.durationMs)}ms with ${result.outputs.length} output${result.outputs.length === 1 ? '' : 's'}.`,
        });
      } else if (result.status === 'failed') {
        showToast({
          type: 'error',
          title: 'Execution Failed',
          message: result.errors[0]?.message || 'Check Errors tab in console.',
        });
      } else {
        showToast({
          type: 'warn',
          title: 'Execution Stopped',
          message: 'Workflow run was cancelled.',
        });
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  }, [isRunning, settings.maxSteps, persistCurrentWorkflow, showToast]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  // Import / Export
  const handleExport = useCallback(() => {
    exportWorkflowFile({
      id: activeWorkflowId,
      name: workflowName,
      description: activeWorkflow?.description || '',
      nodes: stripRuntimeFields(nodesRef.current),
      edges: edgesRef.current,
    });
    showToast({ type: 'success', title: 'Exported', message: 'Workflow downloaded as JSON.' });
  }, [activeWorkflowId, workflowName, activeWorkflow, showToast]);

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelected = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const imported = await readWorkflowFile(file);
        const newWf = {
          id: generateId('wf'),
          name: imported.name,
          description: imported.description || 'Imported from JSON',
          status: 'Ready',
          updatedAt: new Date().toISOString(),
          nodes: imported.nodes,
          edges: imported.edges,
        };
        setWorkflows((prev) => [newWf, ...prev]);
        setActiveWorkflowId(newWf.id);
        setWorkflowName(newWf.name);
        setNodes(newWf.nodes);
        setEdges(newWf.edges);
        setSelectedNodeId(null);
        setIsDirty(false);
        clearHistory();
        clearExecutionState();
        showToast({ type: 'success', title: 'Workflow Imported', message: `Loaded "${newWf.name}".` });
      } catch (err) {
        showToast({ type: 'error', title: 'Import Failed', message: err.message });
      }
    },
    [clearHistory, clearExecutionState, showToast]
  );

  // Workflow Manager actions
  const handleCreateWorkflow = useCallback(() => {
    const startDef = getNodeDefinition('start');
    const newWf = {
      id: generateId('wf'),
      name: `Untitled Workflow ${workflows.length + 1}`,
      description: 'Custom workflow',
      status: 'Ready',
      updatedAt: new Date().toISOString(),
      nodes: [
        {
          id: generateId('start'),
          type: 'flowNode',
          position: { x: 200, y: 180 },
          data: {
            nodeType: 'start',
            label: 'Start',
            config: { ...startDef.defaultConfig },
          },
        },
      ],
      edges: [],
    };
    setWorkflows((prev) => [newWf, ...prev]);
    setActiveWorkflowId(newWf.id);
    setWorkflowName(newWf.name);
    setNodes(newWf.nodes);
    setEdges([]);
    setSelectedNodeId(null);
    setIsDirty(false);
    clearHistory();
    setExecutionStatus('idle');
    setLogs([]);
    setOutputs([]);
    setErrors([]);
    setWorkflowModalOpen(false);
    showToast({ type: 'success', title: 'New Workflow Created', message: newWf.name });
  }, [workflows.length, clearHistory, showToast]);

  const handleDuplicateWorkflow = useCallback(
    (id) => {
      const src = workflows.find((w) => w.id === id);
      if (!src) return;
      const copy = {
        ...src,
        id: generateId('wf'),
        name: `${src.name} (Copy)`,
        isSample: false,
        updatedAt: new Date().toISOString(),
        nodes: stripRuntimeFields(src.nodes || []),
        edges: (src.edges || []).map((e) => ({ ...e })),
      };
      setWorkflows((prev) => [copy, ...prev]);
      showToast({ type: 'info', title: 'Workflow Duplicated', message: copy.name });
    },
    [workflows, showToast]
  );

  const handleDeleteWorkflow = useCallback(
    (id) => {
      const wf = workflows.find((w) => w.id === id);
      if (!wf) return;
      setConfirmState({
        title: 'Delete Workflow',
        message: `Are you sure you want to permanently delete "${wf.name}"?`,
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: () => {
          setWorkflows((prev) => {
            const next = prev.filter((w) => w.id !== id);
            if (next.length === 0) {
              const fallback = createSampleWorkflows();
              setActiveWorkflowId(fallback[0].id);
              setWorkflowName(fallback[0].name);
              setNodes(fallback[0].nodes);
              setEdges(fallback[0].edges);
              return fallback;
            }
            if (id === activeWorkflowId) {
              setActiveWorkflowId(next[0].id);
              setWorkflowName(next[0].name);
              setNodes(next[0].nodes);
              setEdges(next[0].edges);
            }
            return next;
          });
          setConfirmState(null);
          showToast({ type: 'info', title: 'Deleted', message: `Removed "${wf.name}".` });
        },
      });
    },
    [workflows, activeWorkflowId, showToast]
  );

  const handleResetCanvas = useCallback(() => {
    setConfirmState({
      title: 'Reset Current Canvas',
      message: 'This will remove all nodes and connections on the current canvas. Continue?',
      confirmLabel: 'Reset Canvas',
      danger: true,
      onConfirm: () => {
        pushHistory(nodesRef.current, edgesRef.current);
        setNodes([]);
        setEdges([]);
        setSelectedNodeId(null);
        setConfigOpen(false);
        setExecutionStatus('idle');
        setLogs([]);
        setOutputs([]);
        setErrors([]);
        setNodeResults({});
        setEdgeStatuses({});
        setIsDirty(true);
        setWorkflowModalOpen(false);
        setConfirmState(null);
        showToast({ type: 'info', title: 'Canvas Reset', message: 'Canvas cleared.' });
      },
    });
  }, [pushHistory, showToast]);

  const handleRestoreSamples = useCallback(() => {
    const samples = createSampleWorkflows();
    setWorkflows((prev) => {
      const existingIds = new Set(prev.map((w) => w.id));
      const missing = samples.filter((s) => !existingIds.has(s.id));
      return missing.length > 0 ? [...prev, ...missing] : [...samples];
    });
    showToast({ type: 'success', title: 'Samples Ready', message: 'All 3 sample workflows are available.' });
  }, [showToast]);

  const handleRenameWorkflow = useCallback((name) => {
    setWorkflowName(name);
    setIsDirty(true);
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSave: handleSave,
    onUndo: handleUndo,
    onRedo: handleRedo,
    onRun: handleRun,
    onDelete: deleteSelected,
    onDuplicate: () => selectedNodeId && duplicateNode(selectedNodeId),
    onEscape: () => {
      setWorkflowModalOpen(false);
      setSettingsModalOpen(false);
      setHelpModalOpen(false);
      setConfirmState(null);
    },
  });

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  return (
    <div className="ff-shell">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      <TopToolbar
        workflowName={workflowName}
        onRenameWorkflow={handleRenameWorkflow}
        isDirty={isDirty}
        canUndo={canUndo}
        canRedo={canRedo}
        isRunning={isRunning}
        theme={theme}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={handleSave}
        onImport={handleImportClick}
        onExport={handleExport}
        onRun={handleRun}
        onStop={handleStop}
        onOpenWorkflows={() => setWorkflowModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenHelp={() => setHelpModalOpen(true)}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />

      <div className="ff-workspace">
        <NodeLibrary
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onQuickAddNode={(type) => addNode(type)}
        />

        <main className="ff-center-column">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onConnect={handleConnect}
            isValidConnection={isValidConnection}
            onDropNode={addNode}
            onNodeSelect={(id) => {
              setSelectedNodeId(id);
              setConfigOpen(true);
            }}
            onNodeContextConfigure={(id) => {
              setSelectedNodeId(id);
              setConfigOpen(true);
            }}
            onDuplicateNode={duplicateNode}
            onDeleteNode={deleteNode}
            onDeleteEdge={deleteEdge}
            onAddNodeAt={addNode}
            onResetToSample={() => loadWorkflowById(workflows[0]?.id)}
            onRunWorkflow={handleRun}
            onPaneClick={() => {
              setSelectedNodeId(null);
              setConfigOpen(false);
            }}
            settings={settings}
            executionStatus={executionStatus}
            executionDuration={executionDuration}
            edgeStatuses={edgeStatuses}
          />

          <ExecutionConsole
            logs={logs}
            outputs={outputs}
            errors={errors}
            status={executionStatus}
            durationMs={executionDuration}
            onClear={clearExecutionState}
            onNotify={showToast}
          />
        </main>

        <ConfigPanel
          node={selectedNode}
          nodeResult={selectedNode ? nodeResults[selectedNode.id] : null}
          isOpen={configOpen}
          onClose={() => setConfigOpen(false)}
          onApply={applyNodeConfig}
          onDelete={deleteNode}
          onNotify={showToast}
        />
      </div>

      <OwnershipBar />

      <WorkflowManagerModal
        open={workflowModalOpen}
        workflows={workflows}
        activeWorkflowId={activeWorkflowId}
        onClose={() => setWorkflowModalOpen(false)}
        onCreateWorkflow={handleCreateWorkflow}
        onLoadWorkflow={loadWorkflowById}
        onDuplicateWorkflow={handleDuplicateWorkflow}
        onDeleteWorkflow={handleDeleteWorkflow}
        onResetCanvas={handleResetCanvas}
        onLoadSamples={handleRestoreSamples}
      />

      <SettingsModal
        open={settingsModalOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsModalOpen(false)}
      />

      <HelpModal
        open={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
