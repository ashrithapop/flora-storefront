import { paths } from '@flora/contracts';
import type { Product } from '@flora/contracts';
import {
  MAX_QUANTITY,
  useCartStore,
  useFavouritesStore,
  useSessionStore,
} from '@flora/store';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from './Button.js';
import { Icon } from './Icon.js';

type ProductName = Pick<Product, 'id' | 'name'>;

/** Guests go to the login page, then come back and select the heart again. */
export function FavouriteButton({ product }: { product: ProductName }) {
  const isLoggedIn = useSessionStore((state) => state.user !== null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isFavourite = useFavouritesStore((state) => state.productIds.includes(product.id));
  const toggle = useFavouritesStore((state) => state.toggle);

  return (
    <button
      type="button"
      aria-pressed={isFavourite}
      aria-label={`Favourite ${product.name}`}
      onClick={() => {
        if (isLoggedIn) toggle(product.id);
        else void navigate(paths.login(`${pathname}${search}`));
      }}
      className="ui:grid ui:size-11 ui:shrink-0 ui:place-items-center ui:rounded-full ui:bg-white ui:text-blush-600 ui:shadow-card ui:transition-colors ui:hover:bg-blush-100"
    >
      <Icon name="heart" filled={isFavourite} />
    </button>
  );
}

export interface AddToCartButtonProps {
  product: ProductName;
  quantity?: number;
  onAdded?: () => void;
}

export function AddToCartButton({ product, quantity = 1, onAdded }: AddToCartButtonProps) {
  const inCart = useCartStore(
    (state) => state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );
  const addItem = useCartStore((state) => state.addItem);
  const [addedCount, setAddedCount] = useState(0);
  const atLimit = inCart >= MAX_QUANTITY;

  useEffect(() => {
    if (addedCount === 0) return;
    const timer = setTimeout(() => setAddedCount(0), 1800);
    return () => clearTimeout(timer);
  }, [addedCount]);

  let label = 'Add to cart';
  if (addedCount > 0) label = 'Added';
  else if (atLimit) label = `Limit of ${MAX_QUANTITY} reached`;

  return (
    <>
      <Button
        disabled={atLimit}
        aria-label={`${label}: ${product.name}`}
        onClick={() => {
          addItem(product.id, quantity);
          setAddedCount((count) => count + 1);
          onAdded?.();
        }}
      >
        {label}
      </Button>
      <span role="status" className="ui:sr-only">
        {addedCount > 0 ? `${product.name} added to cart` : ''}
      </span>
    </>
  );
}
