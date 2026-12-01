import '@flora/ui/styles.css';
import './styles.css';

import { getProducts } from '@flora/api';
import { paths } from '@flora/contracts';
import type { FlowerArt, Occasion, Product } from '@flora/contracts';
import {
  ErrorState,
  FlowerIllustration,
  ProductGrid,
  ProductGridSkeleton,
  buttonClass,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { Link } from 'react-router';

const SECTION_SIZE = 4;

const heroArt: FlowerArt = {
  shape: 'bouquet',
  petal: '#e0748f',
  accent: '#f4b740',
  background: 'transparent',
};

const occasions: { value: Occasion; label: string; text: string; colour: string }[] = [
  {
    value: 'birthday',
    label: 'Birthday',
    text: 'Bright and joyful',
    colour: 'home:bg-[#fdf0cf]',
  },
  {
    value: 'anniversary',
    label: 'Anniversary',
    text: 'Romantic favourites',
    colour: 'home:bg-blush-100',
  },
  {
    value: 'thank-you',
    label: 'Thank you',
    text: 'A little appreciation',
    colour: 'home:bg-leaf-100',
  },
  {
    value: 'sympathy',
    label: 'Sympathy',
    text: 'Calm and gentle',
    colour: 'home:bg-[#ece6f5]',
  },
];

function Hero() {
  return (
    <section className="home:grid home:items-center home:gap-4 home:overflow-hidden home:rounded-card home:bg-blush-100 home:px-6 home:pt-10 home:sm:px-10 home:md:grid-cols-2 home:md:py-6">
      <div>
        <h1 className="home:font-display home:text-4xl home:leading-tight home:text-balance home:text-leaf-900 home:sm:text-5xl">
          Say it with something that grows
        </h1>
        <p className="home:mt-4 home:max-w-md home:text-lg home:text-muted">
          Fresh stems, potted orchids and hand-tied bouquets for big days and ordinary ones.
        </p>
        <Link to={paths.categories()} className={`${buttonClass()} home:mt-6`}>
          Shop all flowers
        </Link>
      </div>
      <FlowerIllustration
        art={heroArt}
        className="home:mx-auto home:aspect-square home:w-full home:max-w-72 home:md:max-w-96"
      />
    </section>
  );
}

function Occasions() {
  return (
    <section aria-labelledby="occasions-title">
      <h2 id="occasions-title" className="home:font-display home:text-3xl home:text-leaf-900">
        Shop by occasion
      </h2>
      <ul className="home:mt-5 home:grid home:grid-cols-2 home:gap-4 home:xl:grid-cols-4">
        {occasions.map(({ value, label, text, colour }) => (
          <li key={value}>
            <Link
              to={paths.categories({ occasion: value })}
              className={`home:group home:block home:h-full home:rounded-card home:p-5 ${colour}`}
            >
              <span className="home:block home:font-display home:text-xl home:text-leaf-900 home:group-hover:underline">
                {label}
              </span>
              <span className="home:mt-1 home:block home:text-sm home:text-muted">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProductSection({ title, products }: { title: string; products: Product[] }) {
  return (
    <section aria-label={title}>
      <h2 className="home:mb-5 home:font-display home:text-3xl home:text-leaf-900">{title}</h2>
      <ProductGrid products={products} />
    </section>
  );
}

/** The shell mounts this only at "/", so it needs no routes of its own. */
export default function App() {
  usePageTitle('Home');
  const { state, reload } = useAsync('home-products', () => getProducts());

  const products = state.status === 'success' ? state.data : [];
  const featured = products.filter((product) => product.featured).slice(0, SECTION_SIZE);
  const bestsellers = products
    .filter((product) => product.bestseller && !featured.includes(product))
    .slice(0, SECTION_SIZE);

  return (
    <div className="home:space-y-12">
      <Hero />
      {state.status === 'loading' && <ProductGridSkeleton />}
      {state.status === 'error' && <ErrorState onRetry={reload} />}
      {featured.length > 0 && <ProductSection title="Featured flowers" products={featured} />}
      <Occasions />
      {bestsellers.length > 0 && <ProductSection title="Bestsellers" products={bestsellers} />}
    </div>
  );
}
