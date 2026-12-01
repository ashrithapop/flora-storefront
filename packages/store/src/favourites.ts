import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isRecord, safeStorage } from './storage.js';

export interface FavouritesState {
  productIds: string[];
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
      toggle: (productId) =>
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        })),
    }),
    {
      name: 'flora.favourites',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ productIds }) => ({ productIds }),
      merge: (persisted, current) => ({
        ...current,
        productIds: isRecord(persisted) ? sanitiseIds(persisted.productIds) : current.productIds,
      }),
    },
  ),
);
