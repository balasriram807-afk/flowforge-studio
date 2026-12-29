// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
/**
 * LocalStorage persistence helpers for workflows, active selection, and settings.
 */

const KEYS = {
  workflows: 'flowforge.workflows.v1',
  activeId: 'flowforge.activeWorkflowId.v1',
  settings: 'flowforge.settings.v1',
  theme: 'flowforge.theme.v1',
};

export const DEFAULT_SETTINGS = {
  autoSave: true,
  showMiniMap: true,
  snapToGrid: true,
  animatedEdges: true,
  defaultDelayMs: 500,
  maxSteps: 100,
};

export function loadWorkflows() {
  try {
    const raw = localStorage.getItem(KEYS.workflows);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveWorkflows(workflows) {
  try {
    localStorage.setItem(KEYS.workflows, JSON.stringify(workflows));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveWorkflowId() {
  try {
    return localStorage.getItem(KEYS.activeId);
  } catch {
    return null;
  }
}

export function saveActiveWorkflowId(id) {
  try {
    if (id) {
      localStorage.setItem(KEYS.activeId, id);
    } else {
      localStorage.removeItem(KEYS.activeId);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadTheme() {
  try {
    const t = localStorage.getItem(KEYS.theme);
    return t === 'light' || t === 'dark' ? t : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore storage errors
  }
}
