import type { CartItem, Product } from '@flora/contracts';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isRecord, safeStorage } from './storage.js';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 20;

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return MIN_QUANTITY;
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(quantity)));
}

export interface CartState {
  items: CartItem[];
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

/** Merges duplicates and drops anything that isn't a valid cart item. */
function sanitiseItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const quantities = new Map<string, number>();
  for (const item of value as unknown[]) {
    if (!isRecord(item)) continue;
    const { productId, quantity } = item;
    if (typeof productId !== 'string' || typeof quantity !== 'number') continue;
    quantities.set(productId, clampQuantity((quantities.get(productId) ?? 0) + quantity));
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, quantity = 1) =>
        set((state) => {
          const amount = clampQuantity(quantity);
          const exists = state.items.some((item) => item.productId === productId);
          if (!exists) return { items: [...state.items, { productId, quantity: amount }] };
          return {
            items: state.items.map((item) =>
              item.productId === productId
                ? { ...item, quantity: clampQuantity(item.quantity + amount) }
                : item,
            ),
          };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity: clampQuantity(quantity) } : item,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'flora.cart',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ items }) => ({ items }),
      merge: (persisted, current) => ({
        ...current,
        items: isRecord(persisted) ? sanitiseItems(persisted.items) : current.items,
      }),
    },
  ),
);

export function selectCartCount(state: Pick<CartState, 'items'>): number {
  return state.items.reduce((total, item) => total + item.quantity, 0);
}

/** Uses current catalogue prices. Products that no longer exist are skipped. */
export function calculateCartTotal(items: CartItem[], products: Product[]): number {
  const prices = new Map(products.map((product) => [product.id, product.priceCents]));
  return items.reduce(
    (total, item) => total + (prices.get(item.productId) ?? 0) * item.quantity,
    0,
  );
}
