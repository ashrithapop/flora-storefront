import type { StateStorage } from 'zustand/middleware';

const memory = new Map<string, string>();

/**
 * localStorage that falls back to memory when the browser blocks it, for
 * example in private windows or when the storage quota is full.
 */
export const safeStorage: StateStorage = {
  getItem(name) {
    // A value is only in memory if the last write to localStorage failed.
    const fallback = memory.get(name);
    if (fallback !== undefined) return fallback;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      window.localStorage.setItem(name, value);
      memory.delete(name);
    } catch {
      memory.set(name, value);
    }
  },
  removeItem(name) {
    memory.delete(name);
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Nothing was stored, so there is nothing to remove.
    }
  },
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
