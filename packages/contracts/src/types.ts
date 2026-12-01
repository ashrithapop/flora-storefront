export type CategorySlug =
  | 'roses'
  | 'tulips'
  | 'lilies'
  | 'orchids'
  | 'sunflowers'
  | 'mixed-bouquets';

export type Occasion = 'birthday' | 'anniversary' | 'thank-you' | 'sympathy';

export type FlowerShape = 'rose' | 'tulip' | 'lily' | 'orchid' | 'sunflower' | 'bouquet';

/** Describes the local SVG illustration used for a product or category. */
export interface FlowerArt {
  shape: FlowerShape;
  petal: string;
  accent: string;
  background: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategorySlug;
  /** Integer cents, never a floating-point amount. */
  priceCents: number;
  description: string;
  stems: string;
  care: string;
  occasions: Occasion[];
  featured: boolean;
  bestseller: boolean;
  art: FlowerArt;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  art: FlowerArt;
}

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'name';

export interface ProductFilters {
  category?: CategorySlug;
  occasion?: Occasion;
  query?: string;
  sort?: ProductSort;
}

export interface Address {
  line1: string;
  city: string;
  postcode: string;
}

/** A logged-in customer. Never add a password or password hash to this type. */
export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  /** Local calendar date, YYYY-MM-DD. */
  memberSince: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

/** A copy of the product's details at the time of purchase. */
export interface OrderItem {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
}

export type OrderStatus = 'processing' | 'out-for-delivery' | 'delivered';

export interface DeliveryDetails {
  recipient: string;
  address: Address;
  /** Local calendar date, YYYY-MM-DD. */
  deliveryDate: string;
  giftMessage?: string;
}

export interface Order {
  id: string;
  /** ISO timestamp. */
  placedAt: string;
  status: OrderStatus;
  items: OrderItem[];
  totalCents: number;
  delivery: DeliveryDetails;
}
