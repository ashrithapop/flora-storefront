import type {
  DeliveryDetails,
  Order,
  OrderItem,
  OrderStatus,
  Product,
} from '@flora/contracts';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useCartStore } from './cart.js';
import { getAccountKey, getUserId } from './session.js';
import { createKeyedStorage, isRecord } from './storage.js';

const NAME = 'flora.orders';

const statuses: readonly OrderStatus[] = ['processing', 'out-for-delivery', 'delivered'];

function isOrderItem(value: unknown): value is OrderItem {
  return (
    isRecord(value) &&
    typeof value.productId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.unitPriceCents === 'number' &&
    typeof value.quantity === 'number'
  );
}

function isDelivery(value: unknown): value is DeliveryDetails {
  return (
    isRecord(value) &&
    typeof value.recipient === 'string' &&
    typeof value.deliveryDate === 'string' &&
    (value.giftMessage === undefined || typeof value.giftMessage === 'string') &&
    isRecord(value.address) &&
    typeof value.address.line1 === 'string' &&
    typeof value.address.city === 'string' &&
    typeof value.address.postcode === 'string'
  );
}

function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.placedAt === 'string' &&
    !Number.isNaN(Date.parse(value.placedAt)) &&
    statuses.includes(value.status as OrderStatus) &&
    typeof value.totalCents === 'number' &&
    Array.isArray(value.items) &&
    value.items.every(isOrderItem) &&
    isDelivery(value.delivery)
  );
}

export interface OrdersState {
  /** Newest first. Always empty for guests. */
  orders: Order[];
}

export const useOrdersStore = create<OrdersState>()(
  persist((): OrdersState => ({ orders: [] }), {
    name: NAME,
    version: 1,
    storage: createKeyedStorage(() => getAccountKey(NAME)),
    // Never fall back to the current orders: they may belong to another account.
    merge: (persisted) => ({
      orders:
        isRecord(persisted) && Array.isArray(persisted.orders)
          ? persisted.orders.filter(isOrder)
          : [],
    }),
  }),
);

function createOrderId(): string {
  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6).padEnd(4, '0');
  return `PS-${time}-${random}`.toUpperCase();
}

/**
 * Creates an order from the current cart, then clears the cart. Names and
 * prices are copied so later catalogue changes don't alter the order.
 * Throws if the cart is empty, if it contains a product that isn't in
 * `products`, or if `userId`, who submitted the form, is no longer logged in.
 */
export function placeOrder(
  delivery: DeliveryDetails,
  products: Product[],
  userId: string,
): Order {
  if (getUserId() !== userId) {
    throw new Error('You are no longer logged in to this account. Log in and try again.');
  }
  const cartItems = useCartStore.getState().items;
  if (cartItems.length === 0) throw new Error('Your cart is empty.');

  const catalogue = new Map(products.map((product) => [product.id, product]));
  const items = cartItems.map(({ productId, quantity }): OrderItem => {
    const product = catalogue.get(productId);
    if (!product) {
      throw new Error('An item in your cart is no longer available. Remove it to continue.');
    }
    return { productId, name: product.name, unitPriceCents: product.priceCents, quantity };
  });

  const order: Order = {
    id: createOrderId(),
    placedAt: new Date().toISOString(),
    status: 'processing',
    items,
    totalCents: items.reduce((total, item) => total + item.unitPriceCents * item.quantity, 0),
    delivery: { ...delivery, address: { ...delivery.address } },
  };

  useOrdersStore.setState((state) => ({ orders: [order, ...state.orders] }));
  useCartStore.getState().clear();
  return order;
}
