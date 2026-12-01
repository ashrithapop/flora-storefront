import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getAccountKey, getUserId } from './session.js';
import { createKeyedStorage, isRecord } from './storage.js';

const NAME = 'flora.favourites';

export interface FavouritesState {
  /** Always empty for guests. */
  productIds: string[];
  /** Does nothing for guests. */
  toggle: (productId: string) => void;
}

function sanitiseIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string'))];
}

export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set) => ({
      productIds: [],
      toggle: (productId) => {
        if (getUserId() === null) return;
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        }));
      },
    }),
    {
      name: NAME,
      version: 1,
      storage: createKeyedStorage<Pick<FavouritesState, 'productIds'>>(() => getAccountKey(NAME)),
      partialize: ({ productIds }) => ({ productIds }),
      // Never fall back to current.productIds: it may belong to another account.
      merge: (persisted, current) => ({
        ...current,
        productIds: isRecord(persisted) ? sanitiseIds(persisted.productIds) : [],
      }),
    },
  ),
);
