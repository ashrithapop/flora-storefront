import type { AuthUser, Category, Order, Product } from '@flora/contracts';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

export const testUser: AuthUser = {
  id: 'user-1',
  username: 'test.user',
  name: 'Test User',
  email: 'test@example.com',
  memberSince: '2026-01-15',
};

export function makeProduct(changes: Partial<Product> = {}): Product {
  return {
    id: 'test-rose',
    name: 'Test Rose',
    category: 'roses',
    priceCents: 1250,
    description: 'A rose for tests.',
    stems: '12 stems',
    care: 'Keep in water.',
    occasions: ['birthday', 'thank-you'],
    featured: false,
    bestseller: false,
    art: { shape: 'rose', petal: '#f00', accent: '#900', background: '#fee' },
    ...changes,
  };
}

export const testCategory: Category = {
  slug: 'roses',
  name: 'Roses',
  description: 'Roses for tests.',
  art: { shape: 'rose', petal: '#f00', accent: '#900', background: '#fee' },
};

export function makeOrder(changes: Partial<Order> = {}): Order {
  return {
    id: 'PS-1',
    placedAt: '2026-01-20T12:00:00.000Z',
    status: 'processing',
    items: [{ productId: 'test-rose', name: 'Test Rose', unitPriceCents: 1250, quantity: 2 }],
    totalCents: 2500,
    delivery: {
      recipient: 'Test Recipient',
      address: { line1: '1 Test Street', city: 'Testville', postcode: '12345' },
      deliveryDate: '2026-01-25',
    },
    ...changes,
  };
}

function LocationProbe() {
  const { pathname, search, state } = useLocation();
  return (
    <>
      <div data-testid="location">{`${pathname}${search}`}</div>
      <div data-testid="location-state">{JSON.stringify(state)}</div>
    </>
  );
}

interface RenderOptions {
  /** The route that shows the element. Other paths show nothing. */
  route?: string;
  state?: unknown;
}

/** Renders an element in a router. Check navigation with currentUrl(). */
export function renderAt(
  element: ReactElement,
  url = '/',
  { route = '*', state }: RenderOptions = {},
) {
  const [pathname = '/', search] = url.split('?');
  const view = render(
    <MemoryRouter initialEntries={[{ pathname, search: search ? `?${search}` : '', state }]}>
      <Routes>
        <Route path={route} element={element} />
        {route !== '*' && <Route path="*" element={null} />}
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );
  return { ...view, user: userEvent.setup() };
}

export function currentUrl(): string | null {
  return screen.getByTestId('location').textContent;
}

export function currentState(): unknown {
  return JSON.parse(screen.getByTestId('location-state').textContent || 'null');
}

/** Saves a session without loading the store, as if the customer logged in earlier. */
export function saveSession(user: AuthUser): void {
  window.localStorage.setItem('flora.session', JSON.stringify({ state: { user }, version: 1 }));
}

/** The saved customer, or null if nobody is logged in. */
export function readSavedUser(): AuthUser | null {
  const text = window.localStorage.getItem('flora.session');
  if (text === null) return null;
  return (JSON.parse(text) as { state: { user: AuthUser | null } }).state.user;
}

interface BootstrapOptions {
  url: string;
  dev?: boolean;
}

/** Runs a fresh copy of an app's bootstrap file, like opening it in a browser. */
export async function runBootstrap(
  load: () => Promise<unknown>,
  { url, dev = false }: BootstrapOptions,
): Promise<void> {
  jest.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
  window.history.replaceState(null, '', url);
  globalThis.__VITE_ENV__ = { DEV: dev };
  // The fresh copy of React isn't the one that Testing Library's act() uses.
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  await load();
}
