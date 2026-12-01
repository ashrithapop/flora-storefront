import type { PersistStorage, StateStorage, StorageValue } from 'zustand/middleware';

const memory = new Map<string, string>();

/**
 * localStorage that falls back to memory when the browser blocks it, for
 * example in private windows or when the storage quota is full.
 */
export const safeStorage = {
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
} satisfies StateStorage;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Storage for `persist` that looks up its key on every read and write, so the
 * key can depend on who is logged in. A null key means nothing is saved.
 *
 * Invalid data is read as null, not as an error. An error would stop
 * `persist` before `merge`, leaving the last account's data in memory.
 */
export function createKeyedStorage<S>(getKey: () => string | null): PersistStorage<S> {
  return {
    getItem() {
      const key = getKey();
      const text = key === null ? null : safeStorage.getItem(key);
      if (text === null) return null;
      try {
        const value: unknown = JSON.parse(text);
        // Each store checks the contents of `state` in its `merge` function.
        return isRecord(value) ? (value as unknown as StorageValue<S>) : null;
      } catch {
        return null;
      }
    },
    setItem(_name, value) {
      const key = getKey();
      if (key !== null) safeStorage.setItem(key, JSON.stringify(value));
    },
    removeItem() {
      const key = getKey();
      if (key !== null) safeStorage.removeItem(key);
    },
  };
}
