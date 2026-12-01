import type { AuthUser } from '@flora/contracts';
import { GUEST_CART_KEY, useCartStore } from './cart.js';
import { useFavouritesStore } from './favourites.js';
import { useOrdersStore } from './orders.js';
import { SESSION_KEY, getUserId, readUser, useSessionStore } from './session.js';
import { safeStorage } from './storage.js';

/**
 * Loads the current account's data. Reading never saves anything, so this
 * can't overwrite saved data. Don't reset the stores with setState instead,
 * because that would save empty data for the new account.
 */
function loadAccountData(): void {
  void useCartStore.persist.rehydrate();
  void useFavouritesStore.persist.rehydrate();
  void useOrdersStore.persist.rehydrate();
}

/**
 * Logs a customer in and moves the guest cart into their account. Does nothing
 * if they are already logged in.
 */
export function startSession(user: AuthUser): void {
  const nextUser = readUser(user);
  if (!nextUser) throw new Error('The account details are not valid.');
  if (getUserId() === nextUser.id) return;

  const wasGuest = getUserId() === null;
  // Another tab may have changed the guest cart, so load it again first.
  if (wasGuest) void useCartStore.persist.rehydrate();
  const guestItems = wasGuest ? useCartStore.getState().items : [];

  useSessionStore.setState({ user: nextUser });
  loadAccountData();

  for (const { productId, quantity } of guestItems) {
    useCartStore.getState().addItem(productId, quantity);
  }
  if (wasGuest) safeStorage.removeItem(GUEST_CART_KEY);
}

/** Logs the customer out. Their data stays saved for their next login. */
export function endSession(): void {
  if (getUserId() === null) return;
  useSessionStore.setState({ user: null });
  loadAccountData();
}

// Browsers send this event only to the other tabs. The key is null when all
// storage is cleared. Reloading all changes, not only logins, stops a tab from
// saving old data over newer data, such as a cart that was just merged.
window.addEventListener('storage', ({ key }) => {
  if (key !== null && !key.startsWith('flora.')) return;
  if (key === null || key === SESSION_KEY) void useSessionStore.persist.rehydrate();
  loadAccountData();
});
