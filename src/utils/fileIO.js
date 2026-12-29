// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { slugifyFilename } from './format';
import { getNodeDefinition } from '../data/nodeDefinitions';
import { validateNodeConfig, validateConnection } from '../engine/validator';

/**
 * Download arbitrary data as a JSON file.
 */
export function downloadJson(data, filename) {
  const json = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export a workflow object to a JSON file download.
 */
export function exportWorkflowFile(workflow) {
  const payload = {
    schema: 'flowforge.workflow',
    version: 1,
    exportedAt: new Date().toISOString(),
    workflow: {
      id: workflow.id,
      name: workflow.name,
      description: workflow.description || '',
      nodes: workflow.nodes,
      edges: workflow.edges,
    },
  };
  downloadJson(payload, `${slugifyFilename(workflow.name)}.flowforge.json`);
}

/**
 * Read and validate an imported workflow JSON file.
 */
export function readWorkflowFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const wf = parsed?.workflow || parsed;
        if (!wf || !Array.isArray(wf.nodes) || !Array.isArray(wf.edges)) {
          reject(new Error('Invalid workflow file: missing "nodes" or "edges" arrays.'));
          return;
        }
        if (wf.nodes.length > 500 || wf.edges.length > 2000) {
          reject(new Error('Workflow is too large to import (maximum 500 nodes and 2,000 connections).'));
          return;
        }
        const nodeIds = new Set();
        const nodes = wf.nodes.map((node, index) => {
          if (!node || typeof node !== 'object' || Array.isArray(node)) throw new Error(`Node ${index + 1} is invalid.`);
          if (typeof node.id !== 'string' || !node.id.trim() || nodeIds.has(node.id)) throw new Error(`Node ${index + 1} has a missing or duplicate ID.`);
          nodeIds.add(node.id);
          const type = node.data?.nodeType;
          const definition = getNodeDefinition(type);
          if (!definition) throw new Error(`Node "${node.id}" has unsupported type "${type}".`);
          if (!node.position || !Number.isFinite(node.position.x) || !Number.isFinite(node.position.y)) throw new Error(`Node "${node.id}" has invalid position coordinates.`);
          if (node.data?.config != null && (typeof node.data.config !== 'object' || Array.isArray(node.data.config))) throw new Error(`Node "${node.id}" has invalid configuration.`);
          const configErrors = validateNodeConfig({ ...node, data: { ...node.data, nodeType: type, config: node.data?.config || {} } });
          if (configErrors.length) throw new Error(`Node "${node.id}" configuration is invalid: ${configErrors.join(' ')}`);
          return {
            id: node.id,
            type: 'flowNode',
            position: { x: node.position.x, y: node.position.y },
            data: { nodeType: type, label: typeof node.data?.label === 'string' && node.data.label.trim() ? node.data.label : definition.label, config: { ...(node.data?.config || {}) }, status: 'idle' },
          };
        });
        const edgeIds = new Set();
        const pairs = new Set();
        const edges = wf.edges.map((edge, index) => {
          if (!edge || typeof edge !== 'object' || Array.isArray(edge)) throw new Error(`Connection ${index + 1} is invalid.`);
          if (typeof edge.id !== 'string' || !edge.id.trim() || edgeIds.has(edge.id)) throw new Error(`Connection ${index + 1} has a missing or duplicate ID.`);
          edgeIds.add(edge.id);
          if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) throw new Error(`Connection "${edge.id}" points to a node that does not exist.`);
          if (edge.source === edge.target) throw new Error(`Connection "${edge.id}" connects a node to itself.`);
          const sourceNode = nodes.find((node) => node.id === edge.source);
          const targetNode = nodes.find((node) => node.id === edge.target);
          const sourceDef = getNodeDefinition(sourceNode.data.nodeType);
          const targetDef = getNodeDefinition(targetNode.data.nodeType);
          const sourceHandle = edge.sourceHandle || 'out';
          const targetHandle = edge.targetHandle || 'in';
          if (!sourceDef.outputs.includes(sourceHandle)) throw new Error(`Connection "${edge.id}" uses invalid output handle "${sourceHandle}".`);
          if (targetHandle !== 'in') throw new Error(`Connection "${edge.id}" uses unsupported input handle "${targetHandle}".`);
          const priorEdges = edges.slice(0, index);
          const connectionCheck = validateConnection({ source: edge.source, target: edge.target, sourceHandle, targetHandle }, nodes, priorEdges);
          if (!connectionCheck.valid) throw new Error(`Connection "${edge.id}" is invalid: ${connectionCheck.reason}`);
          const pair = `${edge.source}|${edge.target}|${sourceHandle}|${targetHandle}`;
          if (pairs.has(pair)) throw new Error(`Duplicate connection detected: "${edge.id}".`);
          pairs.add(pair);
          return { id: edge.id, source: edge.source, target: edge.target, sourceHandle: edge.sourceHandle ?? 'out', targetHandle: edge.targetHandle ?? 'in', type: edge.type || 'smoothstep', animated: Boolean(edge.animated), ...(edge.label != null ? { label: String(edge.label) } : {}) };
        });
        resolve({
          name: typeof wf.name === 'string' && wf.name.trim() ? wf.name.trim().slice(0, 120) : 'Imported Workflow',
          description: typeof wf.description === 'string' ? wf.description.slice(0, 2000) : '',
          nodes,
          edges,
        });
      } catch (err) {
        reject(new Error(`Failed to parse JSON file: ${err.message}`));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read the selected file.'));
    reader.readAsText(file);
  });
}

/**
 * Copy text to clipboard with fallback.
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}
