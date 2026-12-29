// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { useEffect } from 'react';

function isEditableElement(target) {
  if (!target) return false;
  const tag = target.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.isContentEditable) return true;
  return false;
}

/**
 * Global keyboard shortcuts that safely ignore text input fields.
 */
export function useKeyboardShortcuts({
  onSave,
  onUndo,
  onRedo,
  onRun,
  onDelete,
  onDuplicate,
  onEscape,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (key === 'escape') {
        onEscape?.();
        return;
      }

      // Allow Ctrl+S and Ctrl+Enter even when an input is focused
      if (mod && key === 's') {
        e.preventDefault();
        onSave?.();
        return;
      }

      if (mod && key === 'enter') {
        e.preventDefault();
        onRun?.();
        return;
      }

      // Do not intercept editing keys inside text fields
      if (isEditableElement(e.target)) return;

      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        onUndo?.();
        return;
      }

      if ((mod && key === 'z' && e.shiftKey) || (mod && key === 'y')) {
        e.preventDefault();
        onRedo?.();
        return;
      }

      if (mod && key === 'd') {
        e.preventDefault();
        onDuplicate?.();
        return;
      }

      if (key === 'delete' || key === 'backspace') {
        e.preventDefault();
        onDelete?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSave, onUndo, onRedo, onRun, onDelete, onDuplicate, onEscape]);
}
