import { getProducts } from '@flora/api';
import { useCartStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { makeProduct, renderAt } from '../../../../jest/utils';
import { CartPage } from '../../src/pages/CartPage';

jest.mock('@flora/api', () => ({ getProducts: jest.fn() }));
const getProductsMock = jest.mocked(getProducts);

const lily = makeProduct({ id: 'test-lily', name: 'Test Lily', priceCents: 1000 });

beforeEach(() => {
  getProductsMock.mockResolvedValue([makeProduct(), lily]);
});

describe('CartPage', () => {
  it('shows the empty cart', async () => {
    renderAt(<CartPage />);
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  it('shows items, and updates the total when a quantity changes', async () => {
    useCartStore.getState().addItem('test-rose', 2);
    const { user } = renderAt(<CartPage />);
    expect(screen.getByText('Loading your cart…')).toBeInTheDocument();
    expect(await screen.findByTestId('cart-total')).toHaveTextContent('$25.00');
    expect(screen.getByText('$12.50 each')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Test Rose' }));
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$37.50');
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);
    expect(screen.getByRole('link', { name: 'Check out' })).toHaveAttribute('href', '/checkout');
  });

  it('removes an item and moves focus to the heading', async () => {
    useCartStore.getState().addItem('test-rose');
    useCartStore.getState().addItem('test-lily');
    const { user } = renderAt(<CartPage />);
    await user.click(await screen.findByRole('button', { name: 'Remove Test Rose' }));
    expect(screen.queryByText('Test Rose')).not.toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$10.00');
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus();
  });

  it('blocks checkout until unavailable items are removed', async () => {
    useCartStore.getState().addItem('test-rose');
    useCartStore.getState().addItem('discontinued');
    const { user } = renderAt(<CartPage />);
    const remove = await screen.findByRole('button', { name: 'Remove unavailable item' });
    expect(screen.queryByRole('link', { name: 'Check out' })).not.toBeInTheDocument();
    await user.click(remove);
    expect(screen.getByRole('link', { name: 'Check out' })).toBeInTheDocument();
  });

  it('can try again if products fail to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    useCartStore.getState().addItem('test-rose');
    getProductsMock.mockRejectedValueOnce(new Error('Failed'));
    const { user } = renderAt(<CartPage />);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByTestId('cart-total')).toHaveTextContent('$12.50');
  });
});
