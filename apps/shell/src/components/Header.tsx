import { paths } from '@flora/contracts';
import { selectCartCount, useCartStore, useSessionStore } from '@flora/store';
import { Icon } from '@flora/ui';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useLoginNext } from './useLoginNext';

const iconClass =
  'shell:relative shell:grid shell:size-11 shell:shrink-0 shell:place-items-center shell:rounded-full shell:text-leaf-900 shell:transition-colors shell:hover:bg-leaf-100';

function SearchForm() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const query =
    pathname === paths.categories() ? (new URLSearchParams(search).get('q') ?? '') : '';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q');
    void navigate(paths.categories({ q: typeof value === 'string' ? value.trim() : '' }));
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="shell:relative shell:order-last shell:w-full shell:md:order-none shell:md:mx-auto shell:md:max-w-md"
    >
      {/* The key resets the text when the search in the URL changes. */}
      <input
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        aria-label="Search flowers"
        placeholder="Search flowers"
        className="shell:h-11 shell:w-full shell:rounded-full shell:border shell:border-sand shell:bg-white shell:pr-12 shell:pl-5"
      />
      <button
        type="submit"
        aria-label="Search"
        className="shell:absolute shell:top-0 shell:right-0 shell:grid shell:size-11 shell:place-items-center shell:rounded-full shell:text-leaf-700"
      >
        <Icon name="search" />
      </button>
    </form>
  );
}

function AccountLink() {
  const user = useSessionStore((state) => state.user);
  const next = useLoginNext();

  return (
    <Link
      to={user ? paths.profile() : paths.login(next)}
      aria-label={user ? `${user.name}, My Profile` : 'Log in'}
      className="shell:flex shell:h-11 shell:min-w-11 shell:shrink-0 shell:items-center shell:justify-center shell:gap-2 shell:rounded-full shell:text-leaf-900 shell:transition-colors shell:hover:bg-leaf-100 shell:md:px-3"
    >
      <Icon name="user" />
      <span className="shell:hidden shell:max-w-32 shell:truncate shell:md:inline">
        {user ? user.name : 'Log in'}
      </span>
    </Link>
  );
}

export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const cartCount = useCartStore(selectCartCount);

  return (
    <header className="shell:sticky shell:top-0 shell:z-30 shell:border-b shell:border-sand shell:bg-cream">
      <div className="shell:mx-auto shell:flex shell:max-w-[100rem] shell:flex-wrap shell:items-center shell:gap-y-2 shell:px-4 shell:sm:gap-x-2 shell:py-3 shell:sm:px-6 shell:md:h-18 shell:md:flex-nowrap shell:md:py-0">
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={onOpenMenu}
          className={`${iconClass} shell:lg:hidden`}
        >
          <Icon name="menu" />
        </button>
        <Link
          to={paths.home()}
          className="shell:mr-auto shell:flex shell:items-center shell:gap-2 shell:font-display shell:text-lg shell:whitespace-nowrap shell:min-[24rem]:text-xl shell:text-leaf-900 shell:md:mr-0 shell:md:text-2xl"
        >
          <img
            src="/favicon.svg"
            alt=""
            width="28"
            height="28"
            className="shell:hidden shell:min-[30rem]:block"
          />
          Petal &amp; Stem
        </Link>
        <SearchForm />
        <AccountLink />
        <Link to={paths.favourites()} aria-label="Favourites" className={iconClass}>
          <Icon name="heart" />
        </Link>
        <Link
          to={paths.cart()}
          aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          className={iconClass}
        >
          <Icon name="bag" />
          {cartCount > 0 && (
            <span
              aria-hidden="true"
              data-testid="cart-count"
              className="shell:absolute shell:top-0 shell:right-0 shell:grid shell:h-5 shell:min-w-5 shell:place-items-center shell:rounded-full shell:bg-blush-600 shell:px-1 shell:text-xs shell:font-semibold shell:text-white shell:tabular-nums"
            >
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
