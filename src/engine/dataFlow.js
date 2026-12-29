// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
/**
 * Graph traversal and data-flow helpers for workflow execution.
 */

export function buildOutgoingMap(edges) {
  const map = new Map();
  for (const edge of edges) {
    if (!map.has(edge.source)) map.set(edge.source, []);
    map.get(edge.source).push(edge);
  }
  return map;
}

export function buildIncomingMap(edges) {
  const map = new Map();
  for (const edge of edges) {
    if (!map.has(edge.target)) map.set(edge.target, []);
    map.get(edge.target).push(edge);
  }
  return map;
}

/**
 * Returns true if adding source -> target would create a cycle.
 */
export function createsCycle(edges, source, target) {
  if (source === target) return true;
  const outgoing = buildOutgoingMap(edges);
  const visited = new Set();
  const stack = [target];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === source) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    const nextEdges = outgoing.get(current) || [];
    for (const e of nextEdges) {
      stack.push(e.target);
    }
  }
  return false;
}

/**
 * Collects all downstream node IDs reachable from the given starting edges.
 */
export function collectReachableNodes(startNodeIds, outgoingMap) {
  const visited = new Set();
  const queue = [...startNodeIds];
  while (queue.length > 0) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    const edges = outgoingMap.get(id) || [];
    for (const e of edges) {
      if (!visited.has(e.target)) queue.push(e.target);
    }
  }
  return visited;
}
