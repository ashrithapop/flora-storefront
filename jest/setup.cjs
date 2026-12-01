require('@testing-library/jest-dom');

// jsdom doesn't support these features. Don't use jest.fn() here, because
// `resetMocks` would remove what it does before each test.
window.scrollTo = () => undefined;
window.matchMedia = (media) => ({
  media,
  matches: false,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
});
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};

beforeEach(() => {
  globalThis.__VITE_ENV__ = { DEV: false };
  document.title = '';
  // Reset the shared stores the way they respond when another tab clears storage.
  window.localStorage.clear();
  window.dispatchEvent(new StorageEvent('storage', { key: null }));
});
