import type { Occasion, ProductSort } from '@flora/contracts';

export const occasionLabels: Record<Occasion, string> = {
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  'thank-you': 'Thank you',
  sympathy: 'Sympathy',
};

export const sortLabels: Record<ProductSort, string> = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A to Z',
};

export interface UrlFilters {
  query: string;
  occasion?: Occasion;
  sort: ProductSort;
}

function isKeyOf<T extends object>(labels: T, value: string | null): value is keyof T & string {
  return value !== null && Object.hasOwn(labels, value);
}

/** Reads filters from the URL and ignores values it doesn't recognise. */
export function readFilters(params: URLSearchParams): UrlFilters {
  const occasion = params.get('occasion');
  const sort = params.get('sort');
  return {
    query: params.get('q')?.trim() ?? '',
    occasion: isKeyOf(occasionLabels, occasion) ? occasion : undefined,
    sort: isKeyOf(sortLabels, sort) ? sort : 'featured',
  };
}
