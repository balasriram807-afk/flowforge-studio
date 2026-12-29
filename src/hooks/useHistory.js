// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY = 40;

/**
 * Simple undo/redo snapshot stack for workflow graph state ({ nodes, edges }).
 */
export function useHistory() {
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const [, forceUpdate] = useState(0);

  const bump = () => forceUpdate((n) => n + 1);

  const cloneSnapshot = (nodes, edges) => ({
    nodes: nodes.map((n) => ({
      ...n,
      position: { ...n.position },
      data: {
        ...n.data,
        config: { ...(n.data?.config || {}) },
      },
    })),
    edges: edges.map((e) => ({ ...e })),
  });

  const pushHistory = useCallback((nodes, edges) => {
    pastRef.current.push(cloneSnapshot(nodes, edges));
    if (pastRef.current.length > MAX_HISTORY) {
      pastRef.current.shift();
    }
    futureRef.current = [];
    bump();
  }, []);

  const undo = useCallback((currentNodes, currentEdges) => {
    if (pastRef.current.length === 0) return null;
    const prev = pastRef.current.pop();
    futureRef.current.push(cloneSnapshot(currentNodes, currentEdges));
    bump();
    return prev;
  }, []);

  const redo = useCallback((currentNodes, currentEdges) => {
    if (futureRef.current.length === 0) return null;
    const next = futureRef.current.pop();
    pastRef.current.push(cloneSnapshot(currentNodes, currentEdges));
    bump();
    return next;
  }, []);

  const clearHistory = useCallback(() => {
    pastRef.current = [];
    futureRef.current = [];
    bump();
  }, []);

  return {
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
    pushHistory,
    undo,
    redo,
    clearHistory,
  };
}
