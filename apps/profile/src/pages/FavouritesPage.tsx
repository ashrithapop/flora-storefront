import { getProducts } from '@flora/api';
import { paths } from '@flora/contracts';
import { useFavouritesStore } from '@flora/store';
import {
  EmptyState,
  ErrorState,
  ProductGrid,
  ProductGridSkeleton,
  buttonClass,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { Link } from 'react-router';

function FavouritesContent() {
  const productIds = useFavouritesStore((state) => state.productIds);
  const { state, reload } = useAsync('favourite-products', () => getProducts());

  if (state.status === 'loading') return <ProductGridSkeleton />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  // Products that are no longer sold are left out.
  const favourites = state.data.filter((product) => productIds.includes(product.id));
  if (favourites.length === 0) {
    return (
      <EmptyState
        title="No favourites yet"
        action={
          <Link to={paths.categories()} className={buttonClass()}>
            Find flowers you love
          </Link>
        }
      >
        Select the heart on any flower to save it here.
      </EmptyState>
    );
  }
  return <ProductGrid products={favourites} />;
}

export function FavouritesPage() {
  usePageTitle('Favourites');
  return (
    <div className="prof:space-y-6">
      <h1 className="prof:font-display prof:text-4xl prof:text-leaf-900">Favourites</h1>
      <FavouritesContent />
    </div>
  );
}
