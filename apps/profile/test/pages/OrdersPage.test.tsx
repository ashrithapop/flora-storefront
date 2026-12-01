import { startSession, useOrdersStore } from '@flora/store';
import { screen, within } from '@testing-library/react';
import { makeOrder, renderAt, testUser } from '../../../../jest/utils';
import { OrdersPage } from '../../src/pages/OrdersPage';

beforeEach(() => startSession(testUser));

describe('OrdersPage', () => {
  it('shows a message when there are no orders', () => {
    renderAt(<OrdersPage />);
    expect(screen.getByText('No orders yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop all flowers' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });

  it('lists orders in the same order as the store, with their details', () => {
    useOrdersStore.setState({
      orders: [makeOrder({ id: 'PS-2', status: 'delivered' }), makeOrder()],
    });
    renderAt(<OrdersPage />);
    const orders = screen.getAllByRole('article');
    expect(orders).toHaveLength(2);

    const newest = within(orders[0]!);
    expect(newest.getByRole('heading', { name: 'January 20, 2026' })).toBeInTheDocument();
    expect(newest.getByText('Delivered')).toBeInTheDocument();
    expect(newest.getByText('Test Rose × 2')).toBeInTheDocument();
    expect(newest.getByText('$25.00')).toBeInTheDocument();
    expect(newest.getByRole('link', { name: 'View order PS-2' })).toHaveAttribute(
      'href',
      '/profile/orders/PS-2',
    );
  });
});
