import { formatMoney, paths } from '@flora/contracts';
import type { Product } from '@flora/contracts';
import { Link } from 'react-router';
import { FlowerIllustration } from './FlowerIllustration.js';
import { AddToCartButton, FavouriteButton } from './ProductActions.js';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="ui:relative ui:flex ui:h-full ui:flex-col ui:overflow-hidden ui:rounded-card ui:bg-white ui:shadow-card">
      <Link
        to={paths.product(product.id)}
        className="ui:group ui:flex ui:flex-1 ui:flex-col ui:rounded-t-card"
      >
        <FlowerIllustration art={product.art} className="ui:aspect-[4/3] ui:w-full" />
        <span className="ui:flex ui:flex-1 ui:flex-col ui:gap-1 ui:px-4 ui:pt-4">
          <span className="ui:font-display ui:text-lg ui:leading-snug ui:text-leaf-900 ui:group-hover:underline">
            {product.name}
          </span>
          <span className="ui:text-sm ui:text-muted">{product.stems}</span>
        </span>
      </Link>
      <div className="ui:absolute ui:top-3 ui:right-3">
        <FavouriteButton product={product} />
      </div>
      <div className="ui:flex ui:flex-wrap ui:items-center ui:justify-between ui:gap-3 ui:p-4">
        <span className="ui:font-semibold ui:tabular-nums">{formatMoney(product.priceCents)}</span>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

const gridClass =
  'ui:grid ui:grid-cols-1 ui:gap-5 ui:min-[30rem]:grid-cols-2 ui:xl:grid-cols-4';

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className={gridClass}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status">
      <span className="ui:sr-only">Loading flowers…</span>
      <div aria-hidden="true" className={gridClass}>
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="ui:h-80 ui:animate-pulse ui:rounded-card ui:bg-sand/60"
          />
        ))}
      </div>
    </div>
  );
}
