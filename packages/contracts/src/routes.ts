import type { CategorySlug, Occasion } from './types.js';

/** Where the shell mounts each microfrontend. */
export const basePaths = {
  home: '/',
  categories: '/categories',
  profile: '/profile',
  checkout: '/checkout',
  auth: '/auth',
} as const;

export interface CategorySearch {
  q?: string;
  occasion?: Occasion;
}

function withSearch(path: string, search: CategorySearch): string {
  const params = new URLSearchParams();
  if (search.q) params.set('q', search.q);
  if (search.occasion) params.set('occasion', search.occasion);
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

function authPath(page: string, next?: string): string {
  const path = `${basePaths.auth}/${page}`;
  return next ? `${path}?${new URLSearchParams({ next }).toString()}` : path;
}

/**
 * Returns where to go after login. `next` comes from the URL, so anyone can
 * change it: only paths on this site are allowed, and everything else becomes
 * Home. Auth pages are rejected too, because they would redirect in a loop.
 */
export function safeNext(value: string | null | undefined, origin: string): string {
  if (!value?.startsWith('/') || value.includes('\\')) return basePaths.home;
  try {
    const url = new URL(value, origin);
    // "/.//example.com" has this origin, but its path becomes "//example.com",
    // which a browser treats as another site.
    if (url.origin !== new URL(origin).origin || url.pathname.startsWith('//')) {
      return basePaths.home;
    }
    // React Router decodes paths and ignores letter case, so do the same here.
    const path = decodeURIComponent(url.pathname).toLowerCase();
    if (path === basePaths.auth || path.startsWith(`${basePaths.auth}/`)) return basePaths.home;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return basePaths.home;
  }
}

/** Absolute paths. Use these for every link, including links between apps. */
export const paths = {
  home: () => basePaths.home,
  categories: (search: CategorySearch = {}) => withSearch(basePaths.categories, search),
  category: (slug: CategorySlug) => `${basePaths.categories}/${slug}`,
  product: (id: string) => `${basePaths.categories}/product/${encodeURIComponent(id)}`,
  profile: () => basePaths.profile,
  favourites: () => `${basePaths.profile}/favourites`,
  orders: () => `${basePaths.profile}/orders`,
  order: (id: string) => `${basePaths.profile}/orders/${encodeURIComponent(id)}`,
  cart: () => `${basePaths.checkout}/cart`,
  checkout: () => basePaths.checkout,
  confirmation: (id: string) => `${basePaths.checkout}/confirmation/${encodeURIComponent(id)}`,
  // `next` is the path to open after login.
  login: (next?: string) => authPath('login', next),
  signUp: (next?: string) => authPath('signup', next),
  forgotPassword: (next?: string) => authPath('forgot-password', next),
  resetPassword: (next?: string) => authPath('reset-password', next),
};
