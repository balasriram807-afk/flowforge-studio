// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { safeJsonParse } from '../utils/format';
import { getNodeDefinition } from '../data/nodeDefinitions';
import { createsCycle } from './dataFlow';

/**
 * Validate a single node's configuration. Returns array of error strings.
 */
export function validateNodeConfig(node) {
  const errors = [];
  const nodeType = node.data?.nodeType;
  const config = node.data?.config || {};

  switch (nodeType) {
    case 'start':
      if (config.dataMode === 'json' && String(config.initialData || '').trim()) {
        const parsed = safeJsonParse(config.initialData, Symbol('invalid'));
        if (typeof parsed === 'symbol') {
          errors.push('Initial JSON payload contains invalid JSON syntax.');
        }
      }
      break;

    case 'input':
      if (!config.useUpstreamIfPresent) {
        if (config.valueType === 'number') {
          if (config.value === '' || Number.isNaN(Number(config.value))) {
            errors.push('Number input must be a valid numeric value.');
          }
        } else if (config.valueType === 'json') {
          const parsed = safeJsonParse(String(config.value ?? ''), Symbol('invalid'));
          if (typeof parsed === 'symbol') {
            errors.push('JSON input contains invalid JSON syntax.');
          }
        } else if (config.valueType === 'array') {
          const text = String(config.value ?? '').trim();
          if (text.startsWith('[') || text.startsWith('{')) {
            const parsed = safeJsonParse(text, Symbol('invalid'));
            if (typeof parsed === 'symbol' || !Array.isArray(parsed)) {
              errors.push('Array input must be valid JSON array syntax.');
            }
          }
        }
      }
      break;

    case 'transform':
      if (config.operation === 'extractField' && !String(config.fieldPath || '').trim()) {
        errors.push('Extract JSON field requires a field path (e.g. user.name).');
      }
      if (config.operation === 'mapObject') {
        const parsed = safeJsonParse(config.mappingJson || '{}', Symbol('invalid'));
        if (typeof parsed === 'symbol' || typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          errors.push('Object mapping must be a valid JSON object.');
        }
      }
      break;

    case 'delay': {
      const ms = Number(config.delayMs);
      if (Number.isNaN(ms) || ms < 0) {
        errors.push('Delay must be 0 ms or greater.');
      } else if (ms > 30000) {
        errors.push('Delay cannot exceed 30,000 ms (30 seconds).');
      }
      break;
    }

    default:
      break;
  }

  return errors;
}

/**
 * Validate a proposed React Flow connection between two nodes.
 */
export function validateConnection(connection, nodes, edges) {
  const { source, target, sourceHandle, targetHandle } = connection;
  if (!source || !target) {
    return { valid: false, reason: 'Invalid source or target node.' };
  }
  if (source === target) {
    return { valid: false, reason: 'Cannot connect a node to itself.' };
  }

  const sourceNode = nodes.find((n) => n.id === source);
  const targetNode = nodes.find((n) => n.id === target);
  if (!sourceNode || !targetNode) {
    return { valid: false, reason: 'Connected node does not exist.' };
  }

  const targetDef = getNodeDefinition(targetNode.data?.nodeType);
  if (targetDef.maxInputs === 0) {
    return { valid: false, reason: `${targetDef.label} nodes cannot receive incoming connections.` };
  }

  const sourceDef = getNodeDefinition(sourceNode.data?.nodeType);
  if (sourceDef.outputs.length === 0) {
    return { valid: false, reason: `${sourceDef.label} nodes cannot have outgoing connections.` };
  }

  const duplicate = edges.some(
    (e) =>
      e.source === source &&
      e.target === target &&
      (e.sourceHandle || 'out') === (sourceHandle || 'out') &&
      (e.targetHandle || 'in') === (targetHandle || 'in')
  );
  if (duplicate) {
    return { valid: false, reason: 'Connection already exists.' };
  }

  if (createsCycle(edges, source, target)) {
    return { valid: false, reason: 'Connection would create an infinite loop (cycle).' };
  }

  return { valid: true };
}

/**
 * Validate an entire workflow before execution.
 */
export function validateWorkflow(nodes, edges) {
  const errors = [];
  const warnings = [];

  if (!nodes || nodes.length === 0) {
    errors.push({ nodeId: null, message: 'Canvas is empty. Add a Start node to begin.' });
    return { valid: false, errors, warnings };
  }

  const startNodes = nodes.filter((n) => n.data?.nodeType === 'start');
  if (startNodes.length === 0) {
    errors.push({ nodeId: null, message: 'Workflow is missing a Start node.' });
  } else if (startNodes.length > 1) {
    warnings.push({
      nodeId: startNodes[1].id,
      message: `Multiple Start nodes detected (${startNodes.length}). Execution will begin from "${startNodes[0].data?.label || 'Start'}".`,
    });
  }

  const outputNodes = nodes.filter((n) => n.data?.nodeType === 'output');
  if (outputNodes.length === 0) {
    warnings.push({
      nodeId: null,
      message: 'No Output node found. Results will still be recorded in execution logs.',
    });
  }

  // Check dangling edges
  const nodeIds = new Set(nodes.map((n) => n.id));
  for (const edge of edges) {
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
      errors.push({ nodeId: null, message: `Invalid edge "${edge.id}" references a missing node.` });
    }
  }

  // Check per-node configs
  for (const node of nodes) {
    const nodeErrors = validateNodeConfig(node);
    for (const msg of nodeErrors) {
      errors.push({
        nodeId: node.id,
        nodeLabel: node.data?.label || node.id,
        message: `${node.data?.label || node.data?.nodeType}: ${msg}`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    startNode: startNodes[0] || null,
  };
}
