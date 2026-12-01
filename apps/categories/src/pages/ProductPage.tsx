import { getProduct } from '@flora/api';
import { formatMoney, paths } from '@flora/contracts';
import type { Product } from '@flora/contracts';
import { MAX_QUANTITY, MIN_QUANTITY, useCartStore } from '@flora/store';
import {
  AddToCartButton,
  ErrorState,
  FavouriteButton,
  FlowerIllustration,
  QuantityPicker,
  Skeleton,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { occasionLabels } from '../filters';
import { NotFound } from './NotFound';

const termClass = 'cat:font-semibold cat:text-leaf-900';

function ProductDetails({ product }: { product: Product }) {
  usePageTitle(product.name);
  const [selected, setSelected] = useState(MIN_QUANTITY);
  const inCart = useCartStore(
    (state) => state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );

  // The limit applies to the whole cart, so include what's already in it.
  const max = Math.max(MIN_QUANTITY, MAX_QUANTITY - inCart);
  const quantity = Math.min(selected, max);

  return (
    <article className="cat:grid cat:gap-8 cat:lg:grid-cols-2 cat:lg:gap-12">
      <FlowerIllustration
        art={product.art}
        className="cat:aspect-square cat:max-h-[36rem] cat:w-full cat:rounded-card"
      />
      <div>
        <div className="cat:flex cat:items-start cat:justify-between cat:gap-4">
          <h1 className="cat:font-display cat:text-4xl cat:text-leaf-900">{product.name}</h1>
          <FavouriteButton product={product} />
        </div>
        <p className="cat:mt-3 cat:text-2xl cat:font-semibold cat:tabular-nums">
          {formatMoney(product.priceCents)}
        </p>
        <p className="cat:mt-4 cat:text-lg cat:text-muted">{product.description}</p>

        <div className="cat:mt-6 cat:flex cat:flex-wrap cat:items-center cat:gap-4">
          <QuantityPicker
            name={product.name}
            value={quantity}
            max={max}
            onChange={setSelected}
          />
          <AddToCartButton
            product={product}
            quantity={quantity}
            onAdded={() => setSelected(MIN_QUANTITY)}
          />
        </div>
        {inCart > 0 && (
          <p className="cat:mt-3 cat:text-sm cat:text-muted">
            {inCart} in your cart.{' '}
            <Link to={paths.cart()} className="cat:text-leaf-700 cat:underline">
              View cart
            </Link>
          </p>
        )}

        <dl className="cat:mt-8 cat:space-y-4 cat:border-t cat:border-sand cat:pt-6">
          <div>
            <dt className={termClass}>What you get</dt>
            <dd>{product.stems}</dd>
          </div>
          <div>
            <dt className={termClass}>Care</dt>
            <dd>{product.care}</dd>
          </div>
          <div>
            <dt className={termClass}>Good for</dt>
            <dd>{product.occasions.map((occasion) => occasionLabels[occasion]).join(', ')}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

export function ProductPage() {
  const { id = '' } = useParams();
  const { state, reload } = useAsync(`product:${id}`, () => getProduct(id));

  if (state.status === 'loading') return <Skeleton label="Loading flower…" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;
  if (!state.data) return <NotFound title="We can't find that flower" />;

  return (
    <div className="cat:space-y-6">
      <Link
        to={paths.category(state.data.category)}
        className="cat:inline-flex cat:min-h-11 cat:items-center cat:text-leaf-700 cat:underline"
      >
        Back to category
      </Link>
      {/* The key resets the quantity when the product changes. */}
      <ProductDetails key={state.data.id} product={state.data} />
    </div>
  );
}
