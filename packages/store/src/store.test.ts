import type { DeliveryDetails, Product } from '@flora/contracts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calculateCartTotal, selectCartCount, useCartStore } from './cart.js';
import { useFavouritesStore } from './favourites.js';
import { placeOrder, sampleOrders, useOrdersStore } from './orders.js';

function makeProduct(id: string, priceCents: number): Product {
  return {
    id,
    name: `Flower ${id}`,
    category: 'roses',
    priceCents,
    description: '',
    stems: '',
    care: '',
    occasions: [],
    featured: false,
    bestseller: false,
    art: { shape: 'rose', petal: '#fff', accent: '#000', background: '#eee' },
  };
}

const delivery: DeliveryDetails = {
  recipient: 'Test Recipient',
  address: { line1: '1 Test Street', city: 'Testville', postcode: '00000' },
  deliveryDate: '2030-01-01',
};

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useFavouritesStore.setState({ productIds: [] });
  useOrdersStore.setState({ orders: sampleOrders });
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('cart', () => {
  it('merges repeated items', () => {
    useCartStore.getState().addItem('a');
    useCartStore.getState().addItem('a', 2);
    expect(useCartStore.getState().items).toEqual([{ productId: 'a', quantity: 3 }]);
  });

  it('keeps quantities between 1 and 20', () => {
    const { addItem, setQuantity } = useCartStore.getState();
    addItem('a', 15);
    addItem('a', 15);
    expect(useCartStore.getState().items[0]?.quantity).toBe(20);
    setQuantity('a', 0);
    expect(useCartStore.getState().items[0]?.quantity).toBe(1);
    setQuantity('a', Number.NaN);
    expect(useCartStore.getState().items[0]?.quantity).toBe(1);
  });

  it('only removes an item when asked to', () => {
    useCartStore.getState().addItem('a');
    useCartStore.getState().addItem('b');
    useCartStore.getState().removeItem('a');
    expect(useCartStore.getState().items).toEqual([{ productId: 'b', quantity: 1 }]);
  });

  it('derives the count and total', () => {
    useCartStore.getState().addItem('a', 2);
    useCartStore.getState().addItem('b', 1);
    const { items } = useCartStore.getState();
    expect(selectCartCount({ items })).toBe(3);
    expect(calculateCartTotal(items, [makeProduct('a', 1999), makeProduct('b', 500)])).toBe(4498);
  });
});

describe('favourites', () => {
  it('adds and removes a product', () => {
    useFavouritesStore.getState().toggle('a');
    expect(useFavouritesStore.getState().productIds).toEqual(['a']);
    useFavouritesStore.getState().toggle('a');
    expect(useFavouritesStore.getState().productIds).toEqual([]);
  });
});

describe('orders', () => {
  it('rejects an empty cart', () => {
    expect(() => placeOrder(delivery, [])).toThrow('cart is empty');
    expect(useOrdersStore.getState().orders).toEqual(sampleOrders);
  });

  it('keeps the cart when an item is unavailable', () => {
    useCartStore.getState().addItem('missing');
    expect(() => placeOrder(delivery, [])).toThrow('no longer available');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useOrdersStore.getState().orders).toEqual(sampleOrders);
  });

  it('puts the new order first and clears the cart', () => {
    useCartStore.getState().addItem('a', 2);
    const order = placeOrder(delivery, [makeProduct('a', 1500)]);
    expect(order.totalCents).toBe(3000);
    expect(useOrdersStore.getState().orders.map(({ id }) => id)).toEqual([
      order.id,
      ...sampleOrders.map(({ id }) => id),
    ]);
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('keeps the original name and price', () => {
    const product = makeProduct('a', 1500);
    useCartStore.getState().addItem('a');
    placeOrder(delivery, [product]);
    product.name = 'Renamed';
    product.priceCents = 9900;
    expect(useOrdersStore.getState().orders[0]?.items[0]).toMatchObject({
      name: 'Flower a',
      unitPriceCents: 1500,
    });
  });
});

describe('saved data', () => {
  it('restores a saved cart', async () => {
    window.localStorage.setItem(
      'flora.cart',
      JSON.stringify({ state: { items: [{ productId: 'a', quantity: 4 }] }, version: 1 }),
    );
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual([{ productId: 'a', quantity: 4 }]);
  });

  it('drops invalid items and merges duplicates', async () => {
    const items = [
      { productId: 'a', quantity: 15 },
      { productId: 'a', quantity: 15 },
      { productId: 7, quantity: 1 },
      null,
    ];
    window.localStorage.setItem('flora.cart', JSON.stringify({ state: { items }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual([{ productId: 'a', quantity: 20 }]);
  });

  it('starts with defaults when saved data is not valid JSON', async () => {
    window.localStorage.setItem('flora.cart', '{broken');
    window.localStorage.setItem('flora.favourites', '{broken');
    window.localStorage.setItem('flora.orders', '{broken');
    vi.resetModules();
    const fresh = await import('./index.js');
    expect(fresh.useCartStore.getState().items).toEqual([]);
    expect(fresh.useFavouritesStore.getState().productIds).toEqual([]);
    expect(fresh.useOrdersStore.getState().orders).toEqual(sampleOrders);
  });

  it('drops orders with missing details', async () => {
    const orders = [{ id: 'broken' }, sampleOrders[0]];
    window.localStorage.setItem('flora.orders', JSON.stringify({ state: { orders }, version: 1 }));
    await useOrdersStore.persist.rehydrate();
    expect(useOrdersStore.getState().orders).toEqual([sampleOrders[0]]);
  });

  it('keeps working when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    useCartStore.getState().addItem('a');
    expect(useCartStore.getState().items).toEqual([{ productId: 'a', quantity: 1 }]);
  });
});
