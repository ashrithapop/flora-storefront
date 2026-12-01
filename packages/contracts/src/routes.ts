import type { CategorySlug, Occasion } from './types.js';

/** Where the shell mounts each microfrontend. */
export const basePaths = {
  home: '/',
  categories: '/categories',
  profile: '/profile',
  checkout: '/checkout',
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
};
