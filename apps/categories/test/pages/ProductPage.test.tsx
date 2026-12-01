import { getProduct } from '@flora/api';
import { startSession, useCartStore, useFavouritesStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { currentUrl, makeProduct, renderAt, testUser } from '../../../../jest/utils';
import { ProductPage } from '../../src/pages/ProductPage';

jest.mock('@flora/api', () => ({ getProduct: jest.fn() }));
const getProductMock = jest.mocked(getProduct);

const url = '/categories/product/test-rose';
const route = '/categories/product/:id';

beforeEach(() => {
  getProductMock.mockResolvedValue(makeProduct());
});

describe('ProductPage', () => {
  it('shows a loading message, then the flower details', async () => {
    renderAt(<ProductPage />, url, { route });
    expect(screen.getByText('Loading flower…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Test Rose' })).toBeInTheDocument();
    expect(getProductMock).toHaveBeenCalledWith('test-rose');
    expect(screen.getByText('$12.50')).toBeInTheDocument();
    expect(screen.getByText('12 stems')).toBeInTheDocument();
    expect(screen.getByText('Birthday, Thank you')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to category' })).toHaveAttribute(
      'href',
      '/categories/roses',
    );
  });

  it('adds the chosen quantity, then resets it to 1', async () => {
    const { user } = renderAt(<ProductPage />, url, { route });
    await user.click(
      await screen.findByRole('button', { name: 'Increase quantity of Test Rose' }),
    );
    await user.click(screen.getByRole('button', { name: 'Add to cart: Test Rose' }));
    expect(useCartStore.getState().items).toEqual([{ productId: 'test-rose', quantity: 2 }]);
    expect(screen.getByText(/2 in your cart/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease quantity of Test Rose' })).toBeDisabled();
  });

  it('counts flowers already in the cart towards the limit', async () => {
    useCartStore.getState().addItem('test-rose', 19);
    const { user } = renderAt(<ProductPage />, url, { route });
    expect(
      await screen.findByRole('button', { name: 'Increase quantity of Test Rose' }),
    ).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Add to cart: Test Rose' }));
    expect(useCartStore.getState().items[0]?.quantity).toBe(20);
  });

  it('does not add more flowers when the cart is at the limit', async () => {
    useCartStore.getState().addItem('test-rose', 20);
    renderAt(<ProductPage />, url, { route });
    expect(
      await screen.findByRole('button', { name: 'Limit of 20 reached: Test Rose' }),
    ).toBeDisabled();
  });

  it('saves a favourite for a logged-in customer', async () => {
    startSession(testUser);
    const { user } = renderAt(<ProductPage />, url, { route });
    const heart = await screen.findByRole('button', { name: 'Favourite Test Rose' });
    await user.click(heart);
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    expect(useFavouritesStore.getState().productIds).toEqual(['test-rose']);
  });

  it('sends guests to login when they select the heart', async () => {
    const { user } = renderAt(<ProductPage />, url, { route });
    await user.click(await screen.findByRole('button', { name: 'Favourite Test Rose' }));
    expect(currentUrl()).toBe(`/auth/login?next=${encodeURIComponent(url)}`);
    expect(useFavouritesStore.getState().productIds).toEqual([]);
  });

  it('shows a not-found page for an unknown flower', async () => {
    getProductMock.mockResolvedValue(null);
    renderAt(<ProductPage />, url, { route });
    expect(await screen.findByText("We can't find that flower")).toBeInTheDocument();
  });

  it('can try again if the flower fails to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getProductMock.mockRejectedValueOnce(new Error('Failed'));
    const { user } = renderAt(<ProductPage />, url, { route });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Test Rose' })).toBeInTheDocument();
  });
});
