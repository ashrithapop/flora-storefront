import type {
  Category,
  CustomerProfile,
  Product,
  ProductFilters,
  ProductSort,
} from '@flora/contracts';
import { categories, products, profile } from './data.js';

/**
 * Mock API. To connect a real backend, replace these function bodies with
 * HTTP calls and keep the signatures the same.
 */
const LATENCY_MS = 200;

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(value)), LATENCY_MS);
  });
}

const comparators: Record<ProductSort, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured),
  'price-asc': (a, b) => a.priceCents - b.priceCents,
  'price-desc': (a, b) => b.priceCents - a.priceCents,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const query = filters.query?.trim().toLowerCase();
  const matches = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.occasion && !product.occasions.includes(filters.occasion)) return false;
    if (query) {
      const text = `${product.name} ${product.description} ${product.category}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });
  return respond(matches.sort(comparators[filters.sort ?? 'featured']));
}

/** Resolves to null when the product does not exist. */
export function getProduct(id: string): Promise<Product | null> {
  return respond(products.find((product) => product.id === id) ?? null);
}

export function getCategories(): Promise<Category[]> {
  return respond(categories);
}

export function getProfile(): Promise<CustomerProfile> {
  return respond(profile);
}
