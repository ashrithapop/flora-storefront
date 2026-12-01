import { startSession, useCartStore } from '@flora/store';
import { act, screen } from '@testing-library/react';
import { currentUrl, renderAt, testUser } from '../../../../jest/utils';
import { Header } from '../../src/components/Header';

const onOpenMenu = jest.fn();

describe('Header', () => {
  it('links to Home and Favourites, and opens the menu', async () => {
    const { user } = renderAt(<Header onOpenMenu={onOpenMenu} />);
    expect(screen.getByRole('link', { name: 'Petal & Stem' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Favourites' })).toHaveAttribute(
      'href',
      '/profile/favourites',
    );
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(onOpenMenu).toHaveBeenCalledTimes(1);
  });

  it('updates the cart count', () => {
    renderAt(<Header onOpenMenu={onOpenMenu} />);
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toHaveAttribute(
      'href',
      '/checkout/cart',
    );
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument();

    act(() => useCartStore.getState().addItem('test-rose'));
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument();
    act(() => useCartStore.getState().addItem('test-rose', 2));
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3');
  });

  it('searches for trimmed text', async () => {
    const { user } = renderAt(<Header onOpenMenu={onOpenMenu} />, '/profile');
    await user.type(screen.getByRole('searchbox', { name: 'Search flowers' }), '  red rose ');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(currentUrl()).toBe('/categories?q=red+rose');
    expect(screen.getByRole('searchbox')).toHaveValue('red rose');
  });

  it('shows all flowers when the search is empty', async () => {
    const { user } = renderAt(<Header onOpenMenu={onOpenMenu} />, '/categories?q=rose');
    await user.clear(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(currentUrl()).toBe('/categories');
  });

  it('lets guests log in and return to the same page', () => {
    renderAt(<Header onOpenMenu={onOpenMenu} />, '/categories?q=rose');
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Fcategories%3Fq%3Drose',
    );
  });

  it('links logged-in customers to My Profile', () => {
    startSession(testUser);
    renderAt(<Header onOpenMenu={onOpenMenu} />);
    expect(screen.getByRole('link', { name: 'Test User, My Profile' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();
  });
});
