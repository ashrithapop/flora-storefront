import type { AuthUser } from '@flora/contracts';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createKeyedStorage, isRecord } from './storage.js';

export const SESSION_KEY = 'flora.session';

export interface SessionState {
  /** Null for guests. Change it with startSession and endSession. */
  user: AuthUser | null;
}

/** Copies only the known fields, so nothing else can be kept in the session. */
export function readUser(value: unknown): AuthUser | null {
  if (!isRecord(value)) return null;
  const { id, username, name, email, memberSince } = value;
  if (
    typeof id !== 'string' ||
    id === '' ||
    typeof username !== 'string' ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof memberSince !== 'string'
  ) {
    return null;
  }
  return { id, username, name, email, memberSince };
}

/** DEMO ONLY. Anyone using this browser can edit the saved session. */
export const useSessionStore = create<SessionState>()(
  persist((): SessionState => ({ user: null }), {
    name: SESSION_KEY,
    version: 1,
    storage: createKeyedStorage(() => SESSION_KEY),
    merge: (persisted) => ({ user: isRecord(persisted) ? readUser(persisted.user) : null }),
  }),
);

export function getUserId(): string | null {
  return useSessionStore.getState().user?.id ?? null;
}

/** The storage key for data that only accounts have. Null for guests. */
export function getAccountKey(name: string): string | null {
  const userId = getUserId();
  return userId === null ? null : `${name}.${userId}`;
}
