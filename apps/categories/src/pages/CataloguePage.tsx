import { getCategories, getProducts } from '@flora/api';
import { paths } from '@flora/contracts';
import type { Category } from '@flora/contracts';
import {
  Button,
  EmptyState,
  ErrorState,
  FlowerIllustration,
  ProductGrid,
  ProductGridSkeleton,
  Skeleton,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { Link, NavLink, useParams, useSearchParams } from 'react-router';
import { occasionLabels, readFilters, sortLabels } from '../filters';
import { NotFound } from './NotFound';

function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <ul className="cat:grid cat:grid-cols-2 cat:gap-4 cat:sm:grid-cols-3 cat:2xl:grid-cols-6">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link
            to={paths.category(category.slug)}
            className="cat:group cat:block cat:h-full cat:overflow-hidden cat:rounded-card cat:bg-white cat:shadow-card"
          >
            <FlowerIllustration art={category.art} className="cat:aspect-[3/2] cat:w-full" />
            <span className="cat:block cat:p-4">
              <span className="cat:block cat:font-display cat:text-lg cat:text-leaf-900 cat:group-hover:underline">
                {category.name}
              </span>
              <span className="cat:mt-1 cat:block cat:text-sm cat:text-muted">
                {category.description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CategoryPills({ categories }: { categories: Category[] }) {
  const pillClass = ({ isActive }: { isActive: boolean }) =>
    `cat:flex cat:min-h-11 cat:items-center cat:rounded-full cat:border cat:px-4 cat:text-sm ${
      isActive
        ? 'cat:border-leaf-700 cat:bg-leaf-700 cat:text-white'
        : 'cat:border-sand cat:bg-white cat:hover:bg-leaf-100'
    }`;

  return (
    <nav aria-label="Flower categories">
      <ul className="cat:flex cat:flex-wrap cat:gap-2">
        <li>
          <NavLink to={paths.categories()} end className={pillClass}>
            All flowers
          </NavLink>
        </li>
        {categories.map((category) => (
          <li key={category.slug}>
            <NavLink to={paths.category(category.slug)} className={pillClass}>
              {category.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: Record<string, string>;
  /** Text for an option that removes this filter. */
  anyLabel?: string;
  onChange: (value: string) => void;
}

function FilterSelect({ label, value, options, anyLabel, onChange }: FilterSelectProps) {
  return (
    <label className="cat:flex cat:flex-1 cat:flex-col cat:gap-1 cat:text-sm cat:sm:flex-none">
      <span className="cat:text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cat:h-11 cat:min-w-36 cat:rounded-full cat:border cat:border-sand cat:bg-white cat:px-4"
      >
        {anyLabel && <option value="">{anyLabel}</option>}
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Catalogue({ categories, category }: { categories: Category[]; category?: Category }) {
  const [params, setParams] = useSearchParams();
  const { query, occasion, sort } = readFilters(params);
  const filtered = query !== '' || occasion !== undefined;

  usePageTitle(category?.name ?? 'Categories');

  const { state, reload } = useAsync(
    JSON.stringify(['products', category?.slug, query, occasion, sort]),
    () => getProducts({ category: category?.slug, query, occasion, sort }),
  );

  function setFilter(name: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    });
  }

  function clearFilters() {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('q');
      next.delete('occasion');
      return next;
    });
  }

  let resultText = '';
  if (state.status === 'success') {
    const count = state.data.length;
    resultText = `${count} ${count === 1 ? 'flower' : 'flowers'}`;
    if (query) resultText += ` matching “${query}”`;
  }

  return (
    <div className="cat:space-y-8">
      <header>
        <h1 className="cat:font-display cat:text-4xl cat:text-leaf-900">
          {category?.name ?? 'Categories'}
        </h1>
        <p className="cat:mt-2 cat:text-muted">
          {category?.description ?? 'Find the right flowers for any moment.'}
        </p>
      </header>

      {category || filtered ? (
        <CategoryPills categories={categories} />
      ) : (
        <CategoryTiles categories={categories} />
      )}

      <section aria-label="Flowers" className="cat:space-y-5">
        <div className="cat:flex cat:flex-wrap cat:items-end cat:justify-between cat:gap-4">
          <div className="cat:flex cat:min-h-11 cat:flex-wrap cat:items-center cat:gap-x-3">
            <p role="status" className="cat:wrap-anywhere">
              {resultText}
            </p>
            {filtered && (
              <Button variant="quiet" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
          <div className="cat:flex cat:w-full cat:flex-wrap cat:gap-3 cat:sm:w-auto">
            <FilterSelect
              label="Occasion"
              value={occasion ?? ''}
              options={occasionLabels}
              anyLabel="Any occasion"
              onChange={(value) => setFilter('occasion', value)}
            />
            <FilterSelect
              label="Sort by"
              value={sort}
              options={sortLabels}
              onChange={(value) => setFilter('sort', value === 'featured' ? '' : value)}
            />
          </div>
        </div>

        {state.status === 'loading' && <ProductGridSkeleton />}
        {state.status === 'error' && <ErrorState onRetry={reload} />}
        {state.status === 'success' &&
          (state.data.length > 0 ? (
            <ProductGrid products={state.data} />
          ) : (
            <EmptyState title="No flowers found">
              Try a different search, or clear your filters.
            </EmptyState>
          ))}
      </section>
    </div>
  );
}

export function CataloguePage() {
  const { slug } = useParams();
  const { state, reload } = useAsync('categories', getCategories);

  if (state.status === 'loading') return <Skeleton label="Loading categories…" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  const category = state.data.find((item) => item.slug === slug);
  if (slug !== undefined && !category) {
    return <NotFound title="We can't find that category" />;
  }
  return <Catalogue categories={state.data} category={category} />;
}
