import type { AuthUser, DeliveryDetails, Order, Product } from '@flora/contracts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { endSession, startSession } from './auth.js';
import { calculateCartTotal, selectCartCount, useCartStore } from './cart.js';
import { useFavouritesStore } from './favourites.js';
import { placeOrder, useOrdersStore } from './orders.js';
import { useSessionStore } from './session.js';

function makeUser(id: string): AuthUser {
  return {
    id,
    username: `user-${id}`,
    name: `User ${id}`,
    email: `${id}@example.com`,
    memberSince: '2026-01-01',
  };
}

const userA = makeUser('a');
const userB = makeUser('b');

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

const savedOrder: Order = {
  id: 'PS-SAVED',
  placedAt: '2026-01-01T10:00:00.000Z',
  status: 'delivered',
  items: [{ productId: 'rose', name: 'Rose', unitPriceCents: 500, quantity: 1 }],
  totalCents: 500,
  delivery,
};

function save(key: string, state: unknown): void {
  window.localStorage.setItem(key, JSON.stringify({ state, version: 1 }));
}

function saved(key: string): unknown {
  const text = window.localStorage.getItem(key);
  return text === null ? null : (JSON.parse(text) as { state: unknown }).state;
}

/** What another tab's change looks like to this tab. */
function notifyStorageChange(key: string | null): void {
  window.dispatchEvent(new StorageEvent('storage', { key }));
}

/** Everything that belongs to one customer. */
function currentData() {
  return {
    cart: useCartStore.getState().items,
    favourites: useFavouritesStore.getState().productIds,
    orders: useOrdersStore.getState().orders.map(({ id }) => id),
  };
}

const noData = { cart: [], favourites: [], orders: [] };

beforeEach(() => {
  window.localStorage.clear();
  notifyStorageChange(null);
});

afterEach(() => {
  vi.restoreAllMocks();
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
    startSession(userA);
    useFavouritesStore.getState().toggle('rose');
    expect(useFavouritesStore.getState().productIds).toEqual(['rose']);
    useFavouritesStore.getState().toggle('rose');
    expect(useFavouritesStore.getState().productIds).toEqual([]);
  });

  it('does nothing for guests', () => {
    useFavouritesStore.getState().toggle('rose');
    expect(useFavouritesStore.getState().productIds).toEqual([]);
    expect(window.localStorage.getItem('flora.favourites')).toBeNull();
  });
});

describe('orders', () => {
  beforeEach(() => startSession(userA));

  it('rejects an empty cart', () => {
    expect(() => placeOrder(delivery, [], userA.id)).toThrow('cart is empty');
    expect(useOrdersStore.getState().orders).toEqual([]);
  });

  it('keeps the cart when an item is unavailable', () => {
    useCartStore.getState().addItem('missing');
    expect(() => placeOrder(delivery, [], userA.id)).toThrow('no longer available');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useOrdersStore.getState().orders).toEqual([]);
  });

  it('puts the new order first and clears the cart', () => {
    useOrdersStore.setState({ orders: [savedOrder] });
    useCartStore.getState().addItem('rose', 2);
    const order = placeOrder(delivery, [makeProduct('rose', 1500)], userA.id);
    expect(order.totalCents).toBe(3000);
    expect(currentData()).toEqual({ ...noData, orders: [order.id, savedOrder.id] });
  });

  it('keeps the original name and price', () => {
    const product = makeProduct('rose', 1500);
    useCartStore.getState().addItem('rose');
    placeOrder(delivery, [product], userA.id);
    product.name = 'Renamed';
    product.priceCents = 9900;
    expect(useOrdersStore.getState().orders[0]?.items[0]).toMatchObject({
      name: 'Flower rose',
      unitPriceCents: 1500,
    });
  });

  it('refuses the order after logout or an account change', () => {
    const products = [makeProduct('rose', 1500)];
    endSession();
    useCartStore.getState().addItem('rose');
    expect(() => placeOrder(delivery, products, userA.id)).toThrow('no longer logged in');
    startSession(userB);
    expect(() => placeOrder(delivery, products, userA.id)).toThrow('no longer logged in');
    expect(currentData()).toEqual({ ...noData, cart: [{ productId: 'rose', quantity: 1 }] });
  });
});

describe('separate account data', () => {
  function fillAccountA() {
    startSession(userA);
    useCartStore.getState().addItem('ordered');
    placeOrder(delivery, [makeProduct('ordered', 100)], userA.id);
    useCartStore.getState().addItem('rose', 2);
    useFavouritesStore.getState().toggle('rose');
    return currentData();
  }

  it('keeps data separate through A, guest, B and A again', () => {
    const dataA = fillAccountA();
    expect(dataA.orders).toHaveLength(1);

    endSession();
    expect(currentData()).toEqual(noData);

    startSession(userB);
    expect(currentData()).toEqual(noData);
    useFavouritesStore.getState().toggle('lily');
    useCartStore.getState().addItem('lily');
    const dataB = currentData();

    endSession();
    startSession(userA);
    expect(currentData()).toEqual(dataA);

    endSession();
    startSession(userB);
    expect(currentData()).toEqual(dataB);
  });

  it('keeps data separate when switching directly between accounts', () => {
    const dataA = fillAccountA();
    startSession(userB);
    expect(currentData()).toEqual(noData);
    startSession(userA);
    expect(currentData()).toEqual(dataA);
  });

  it.each(['{broken', 'null', '[]', '{"state":7,"version":1}', '{"state":{},"version":99}'])(
    "never shows A's data when B's saved data is %s",
    (text) => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const dataA = fillAccountA();
      for (const name of ['cart', 'favourites', 'orders']) {
        window.localStorage.setItem(`flora.${name}.b`, text);
      }
      startSession(userB);
      expect(currentData()).toEqual(noData);
      startSession(userA);
      expect(currentData()).toEqual(dataA);
    },
  );

  it('does not write to another account when switching', () => {
    fillAccountA();
    const before = window.localStorage.getItem('flora.cart.a');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    endSession();
    startSession(userB);
    endSession();
    expect(setItem.mock.calls.map(([key]) => key)).toEqual(Array(3).fill('flora.session'));
    expect(window.localStorage.getItem('flora.cart.a')).toBe(before);
  });

  it("leaves old shared favourites and orders alone, and doesn't show them", async () => {
    save('flora.favourites', { productIds: ['old'] });
    save('flora.orders', { orders: [savedOrder] });
    const before = { ...window.localStorage };
    await useFavouritesStore.persist.rehydrate();
    await useOrdersStore.persist.rehydrate();
    expect(currentData()).toEqual(noData);
    startSession(userA);
    expect(currentData()).toEqual(noData);
    expect({ ...window.localStorage }).toMatchObject(before);
  });
});

describe('guest cart', () => {
  it('is added to the account cart up to the limit, then cleared', () => {
    save('flora.cart.a', { items: [{ productId: 'rose', quantity: 15 }] });
    useCartStore.getState().addItem('rose', 10);
    useCartStore.getState().addItem('lily', 2);
    startSession(userA);
    const merged = [
      { productId: 'rose', quantity: 20 },
      { productId: 'lily', quantity: 2 },
    ];
    expect(useCartStore.getState().items).toEqual(merged);
    expect(saved('flora.cart.a')).toEqual({ items: merged });
    expect(window.localStorage.getItem('flora.cart')).toBeNull();
  });

  it('is added only once', () => {
    useCartStore.getState().addItem('rose', 2);
    startSession(userA);
    startSession(userA);
    endSession();
    expect(useCartStore.getState().items).toEqual([]);
    startSession(userA);
    expect(useCartStore.getState().items).toEqual([{ productId: 'rose', quantity: 2 }]);
  });

  it('includes changes made in another tab', () => {
    save('flora.cart', { items: [{ productId: 'rose', quantity: 3 }] });
    startSession(userA);
    expect(useCartStore.getState().items).toEqual([{ productId: 'rose', quantity: 3 }]);
  });
});

describe('session', () => {
  it('never keeps extra fields, such as a password', () => {
    startSession({ ...userA, password: 'secret' } as AuthUser);
    expect(useSessionStore.getState().user).toEqual(userA);
    expect(JSON.stringify({ ...window.localStorage })).not.toContain('secret');
  });

  it('restores the session and its data after a refresh, without merging again', async () => {
    startSession(userA);
    useCartStore.getState().addItem('rose', 2);
    useFavouritesStore.getState().toggle('rose');
    save('flora.cart', { items: [{ productId: 'lily', quantity: 1 }] });
    vi.resetModules();
    const fresh = await import('./index.js');
    expect(fresh.useSessionStore.getState().user).toEqual(userA);
    expect(fresh.useCartStore.getState().items).toEqual([{ productId: 'rose', quantity: 2 }]);
    expect(fresh.useFavouritesStore.getState().productIds).toEqual(['rose']);
  });

  it.each([{ user: { id: 'a' } }, { user: { ...userA, id: '' } }, 7])(
    'treats the invalid session %j as a guest',
    async (state) => {
      save('flora.session', state);
      await useSessionStore.persist.rehydrate();
      expect(useSessionStore.getState().user).toBeNull();
    },
  );
});

describe('changes in another tab', () => {
  it('follows a login without merging the guest cart', () => {
    useCartStore.getState().addItem('lily');
    save('flora.cart.b', { items: [{ productId: 'rose', quantity: 1 }] });
    save('flora.session', { user: userB });
    notifyStorageChange('flora.session');
    expect(useSessionStore.getState().user).toEqual(userB);
    expect(currentData().cart).toEqual([{ productId: 'rose', quantity: 1 }]);
    expect(saved('flora.cart.b')).toEqual({ items: [{ productId: 'rose', quantity: 1 }] });
  });

  it('follows a logout', () => {
    startSession(userA);
    useFavouritesStore.getState().toggle('rose');
    save('flora.session', { user: null });
    notifyStorageChange('flora.session');
    expect(useSessionStore.getState().user).toBeNull();
    expect(currentData()).toEqual(noData);
  });

  it('loads a newer cart before making changes', () => {
    startSession(userA);
    save('flora.cart.a', { items: [{ productId: 'lily', quantity: 1 }] });
    notifyStorageChange('flora.cart.a');
    useCartStore.getState().addItem('rose');
    expect(currentData().cart).toEqual([
      { productId: 'lily', quantity: 1 },
      { productId: 'rose', quantity: 1 },
    ]);
  });

  it('saves to its own account until it hears about a change', () => {
    startSession(userA);
    save('flora.session', { user: userB });
    useFavouritesStore.getState().toggle('rose');
    expect(saved('flora.favourites.a')).toEqual({ productIds: ['rose'] });
    expect(saved('flora.favourites.b')).toBeNull();
  });

  it('logs out when all storage is cleared', () => {
    startSession(userA);
    useCartStore.getState().addItem('rose');
    window.localStorage.clear();
    notifyStorageChange(null);
    expect(useSessionStore.getState().user).toBeNull();
    expect(currentData()).toEqual(noData);
  });
});

describe('saved data', () => {
  it('drops invalid cart items and merges duplicates', async () => {
    save('flora.cart', {
      items: [
        { productId: 'a', quantity: 15 },
        { productId: 'a', quantity: 15 },
        { productId: 7, quantity: 1 },
        null,
      ],
    });
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual([{ productId: 'a', quantity: 20 }]);
  });

  it('starts with defaults when saved data is not valid JSON', async () => {
    window.localStorage.setItem('flora.session', '{broken');
    window.localStorage.setItem('flora.cart', '{broken');
    vi.resetModules();
    const fresh = await import('./index.js');
    expect(fresh.useSessionStore.getState().user).toBeNull();
    expect(fresh.useCartStore.getState().items).toEqual([]);
  });

  it('drops orders with missing details', () => {
    save('flora.orders.a', { orders: [{ id: 'broken' }, savedOrder] });
    startSession(userA);
    expect(useOrdersStore.getState().orders).toEqual([savedOrder]);
  });

  // Keep this test last: its data stays in the in-memory fallback.
  it('keeps accounts separate when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    startSession(makeUser('blocked-a'));
    useCartStore.getState().addItem('rose');
    startSession(makeUser('blocked-b'));
    expect(currentData()).toEqual(noData);
    startSession(makeUser('blocked-a'));
    expect(currentData().cart).toEqual([{ productId: 'rose', quantity: 1 }]);
  });
});
