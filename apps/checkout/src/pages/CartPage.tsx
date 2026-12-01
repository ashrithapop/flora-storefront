import { getProducts } from '@flora/api';
import { formatMoney, paths } from '@flora/contracts';
import type { CartItem, Product } from '@flora/contracts';
import { calculateCartTotal, useCartStore } from '@flora/store';
import {
  Button,
  ErrorState,
  FlowerIllustration,
  QuantityPicker,
  Skeleton,
  buttonClass,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { useRef } from 'react';
import { Link } from 'react-router';
import { EmptyCart } from '../EmptyCart';

interface CartRowProps {
  item: CartItem;
  /** Undefined when the product is no longer sold. */
  product?: Product;
  onRemove: () => void;
}

function CartRow({ item, product, onRemove }: CartRowProps) {
  const setQuantity = useCartStore((state) => state.setQuantity);

  if (!product) {
    return (
      <li className="chk:flex chk:flex-wrap chk:items-center chk:justify-between chk:gap-3 chk:py-5">
        <p>This item is no longer available. Remove it to check out.</p>
        <Button variant="quiet" onClick={onRemove}>
          Remove unavailable item
        </Button>
      </li>
    );
  }

  return (
    <li className="chk:flex chk:gap-4 chk:py-5">
      <FlowerIllustration
        art={product.art}
        className="chk:size-20 chk:shrink-0 chk:rounded-2xl chk:sm:size-28"
      />
      <div className="chk:min-w-0 chk:flex-1">
        <div className="chk:flex chk:flex-wrap chk:justify-between chk:gap-x-4">
          <Link
            to={paths.product(product.id)}
            className="chk:font-display chk:text-lg chk:text-leaf-900 chk:hover:underline"
          >
            {product.name}
          </Link>
          <span className="chk:font-semibold chk:tabular-nums">
            {formatMoney(product.priceCents * item.quantity)}
          </span>
        </div>
        <p className="chk:text-sm chk:text-muted">{formatMoney(product.priceCents)} each</p>
        <div className="chk:mt-3 chk:flex chk:flex-wrap chk:items-center chk:gap-2">
          <QuantityPicker
            name={product.name}
            value={item.quantity}
            onChange={(quantity) => setQuantity(product.id, quantity)}
          />
          <Button variant="quiet" aria-label={`Remove ${product.name}`} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>
    </li>
  );
}

export function CartPage() {
  usePageTitle('Cart');
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const { state, reload } = useAsync('cart-products', () => getProducts());
  const headingRef = useRef<HTMLHeadingElement>(null);

  if (items.length === 0) return <EmptyCart />;
  if (state.status === 'loading') return <Skeleton label="Loading your cart…" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  const products = new Map(state.data.map((product) => [product.id, product]));
  const hasUnavailable = items.some((item) => !products.has(item.productId));

  return (
    <div className="chk:space-y-6">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="chk:font-display chk:text-4xl chk:text-leaf-900 chk:outline-none"
      >
        Your cart
      </h1>
      <div className="chk:grid chk:items-start chk:gap-6 chk:xl:grid-cols-[1fr_20rem]">
        <ul className="chk:divide-y chk:divide-sand chk:rounded-card chk:bg-white chk:px-5 chk:shadow-card">
          {items.map((item) => (
            <CartRow
              key={item.productId}
              item={item}
              product={products.get(item.productId)}
              onRemove={() => {
                removeItem(item.productId);
                // The Remove button is about to disappear, so move focus somewhere stable.
                headingRef.current?.focus();
              }}
            />
          ))}
        </ul>
        <section
          aria-label="Cart total"
          className="chk:space-y-4 chk:rounded-card chk:bg-leaf-100 chk:p-6"
        >
          <p className="chk:flex chk:justify-between chk:gap-4 chk:text-xl chk:font-semibold">
            <span>Total</span>
            <span data-testid="cart-total" className="chk:tabular-nums">
              {formatMoney(calculateCartTotal(items, state.data))}
            </span>
          </p>
          {hasUnavailable ? (
            <p>Remove unavailable items to check out.</p>
          ) : (
            <Link to={paths.checkout()} className={`${buttonClass()} chk:w-full`}>
              Check out
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
