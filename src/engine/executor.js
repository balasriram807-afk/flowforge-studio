// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { buildOutgoingMap } from './dataFlow';
import { executeNodeOperation } from './nodeOperations';
import { validateWorkflow } from './validator';
import { formatTime } from '../utils/format';

/**
 * Execute a FlowForge workflow with real data processing, conditional branching,
 * cancellation support, cycle/step protection, and live status callbacks.
 */
export async function executeWorkflow({
  nodes,
  edges,
  maxSteps = 100,
  signal,
  onNodeStatus,
  onEdgeStatus,
  onLog,
  onOutput,
}) {
  const startedAt = performance.now();
  const logs = [];
  const errors = [];
  const outputs = [];
  const nodeResults = {};
  const nodeStates = {};
  const executedCount = new Map();

  const emitLog = (level, message, node = null, durationMs = null) => {
    const entry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      time: formatTime(),
      level,
      nodeId: node?.id || null,
      nodeLabel: node?.data?.label || node?.data?.nodeType || 'Workflow',
      message,
      durationMs,
    };
    logs.push(entry);
    onLog?.(entry);
    if (level === 'error') {
      errors.push(entry);
    }
  };

  const setNodeState = (nodeId, status, extra = {}) => {
    nodeStates[nodeId] = status;
    onNodeStatus?.(nodeId, status, extra);
  };

  // Initialize all nodes to idle
  for (const node of nodes) {
    setNodeState(node.id, 'pending', { output: undefined, error: null, durationMs: null });
  }

  // 1. Validate workflow
  const validation = validateWorkflow(nodes, edges);
  for (const warn of validation.warnings) {
    const node = warn.nodeId ? nodes.find((n) => n.id === warn.nodeId) : null;
    emitLog('warn', warn.message, node);
  }

  if (!validation.valid) {
    for (const err of validation.errors) {
      const node = err.nodeId ? nodes.find((n) => n.id === err.nodeId) : null;
      emitLog('error', err.message, node);
      if (err.nodeId) {
        setNodeState(err.nodeId, 'failed', { error: err.message });
      }
    }
    return {
      status: 'failed',
      durationMs: performance.now() - startedAt,
      logs,
      errors,
      outputs,
      nodeResults,
      nodeStates,
    };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const outgoing = buildOutgoingMap(edges);
  const visitedNodes = new Set();
  const activeEdges = new Set();
  const queue = [{ nodeId: validation.startNode.id, inputValue: undefined }];
  let steps = 0;
  let cancelled = false;
  let failed = false;

  emitLog('info', `Execution started (${nodes.length} nodes, ${edges.length} connections).`);

  while (queue.length > 0) {
    if (signal?.aborted) {
      cancelled = true;
      emitLog('warn', 'Workflow execution stopped by user.');
      break;
    }

    steps += 1;
    if (steps > maxSteps) {
      failed = true;
      emitLog('error', `Execution halted: exceeded safety limit of ${maxSteps} steps (possible loop).`);
      break;
    }

    const { nodeId, inputValue } = queue.shift();
    const node = nodeMap.get(nodeId);
    if (!node) continue;

    const runs = (executedCount.get(nodeId) || 0) + 1;
    if (runs > 5) {
      failed = true;
      emitLog('error', `Loop protection triggered on node "${node.data?.label || nodeId}".`, node);
      setNodeState(nodeId, 'failed', { error: 'Loop protection triggered.' });
      break;
    }
    executedCount.set(nodeId, runs);

    visitedNodes.add(nodeId);
    const nodeStart = performance.now();
    setNodeState(nodeId, 'running', {
      input: inputValue,
      error: null,
      statusMessage: node.data?.nodeType === 'delay' ? `Waiting ${node.data?.config?.delayMs || 0}ms...` : null,
    });

    try {
      const result = await executeNodeOperation(node, inputValue, signal);
      const durationMs = performance.now() - nodeStart;

      nodeResults[nodeId] = {
        input: inputValue,
        output: result.output,
        branch: result.branch || null,
        durationMs,
      };

      setNodeState(nodeId, 'completed', {
        input: inputValue,
        output: result.output,
        durationMs,
        statusMessage: null,
      });

      emitLog('success', result.message, node, durationMs);

      if (node.data?.nodeType === 'output') {
        const outEntry = {
          nodeId,
          label: node.data?.config?.outputLabel || node.data?.label || 'Output',
          displayMode: node.data?.config?.displayMode || 'auto',
          value: result.output,
          durationMs,
        };
        outputs.push(outEntry);
        onOutput?.(outEntry);
      }

      // Determine next edges to traverse
      const nodeEdges = outgoing.get(nodeId) || [];
      if (node.data?.nodeType === 'condition') {
        const chosenHandle = result.branch; // 'true' or 'false'
        for (const edge of nodeEdges) {
          const handle = edge.sourceHandle || 'true';
          if (handle === chosenHandle) {
            activeEdges.add(edge.id);
            onEdgeStatus?.(edge.id, 'active');
            queue.push({ nodeId: edge.target, inputValue: result.output });
          } else {
            onEdgeStatus?.(edge.id, 'skipped');
          }
        }
      } else {
        for (const edge of nodeEdges) {
          activeEdges.add(edge.id);
          onEdgeStatus?.(edge.id, 'active');
          queue.push({ nodeId: edge.target, inputValue: result.output });
        }
      }
    } catch (err) {
      const durationMs = performance.now() - nodeStart;
      if (err?.name === 'AbortError') {
        cancelled = true;
        setNodeState(nodeId, 'skipped', { statusMessage: 'Cancelled' });
        emitLog('warn', 'Execution cancelled while waiting.', node, durationMs);
        break;
      }
      failed = true;
      const message = err?.message || 'Unexpected execution error.';
      setNodeState(nodeId, 'failed', { error: message, durationMs, statusMessage: null });
      emitLog('error', message, node, durationMs);
      break;
    }
  }

  // Mark unvisited nodes as skipped
  for (const node of nodes) {
    if (!visitedNodes.has(node.id) && nodeStates[node.id] === 'pending') {
      setNodeState(node.id, 'skipped', { statusMessage: null });
    }
  }

  const totalDurationMs = performance.now() - startedAt;
  const finalStatus = cancelled ? 'stopped' : failed ? 'failed' : 'completed';

  if (finalStatus === 'completed') {
    emitLog('success', `Workflow completed in ${totalDurationMs.toFixed(0)}ms (${outputs.length} output${outputs.length === 1 ? '' : 's'}).`);
  } else if (finalStatus === 'failed') {
    emitLog('error', `Workflow failed after ${totalDurationMs.toFixed(0)}ms.`);
  }

  return {
    status: finalStatus,
    durationMs: totalDurationMs,
    logs,
    errors,
    outputs,
    nodeResults,
    nodeStates,
    activeEdges: Array.from(activeEdges),
  };
}
