import { startSession, useOrdersStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { makeOrder, renderAt, testUser } from '../../../../jest/utils';
import { OrderPage } from '../../src/pages/OrderPage';

const route = '/profile/orders/:id';

beforeEach(() => {
  startSession(testUser);
  useOrdersStore.setState({ orders: [makeOrder()] });
});

describe('OrderPage', () => {
  it('shows the order', () => {
    renderAt(<OrderPage />, '/profile/orders/PS-1', { route });
    expect(screen.getByRole('heading', { level: 1, name: 'Order PS-1' })).toBeInTheDocument();
    expect(screen.getByText('Processing')).toBeInTheDocument();
    expect(screen.getByText('Placed on January 20, 2026')).toBeInTheDocument();
    expect(screen.getByText(/Test Recipient/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to My Orders' })).toHaveAttribute(
      'href',
      '/profile/orders',
    );
    expect(document.title).toContain('Order PS-1');
  });

  it('shows a not-found page for an unknown order', () => {
    renderAt(<OrderPage />, '/profile/orders/unknown', { route });
    expect(screen.getByText("We can't find that order")).toBeInTheDocument();
    expect(document.title).toContain('Order not found');
  });
});
