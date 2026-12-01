import { startSession, useOrdersStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { makeOrder, renderAt, testUser } from '../../../../jest/utils';
import { ConfirmationPage } from '../../src/pages/ConfirmationPage';

const route = '/checkout/confirmation/:id';

beforeEach(() => {
  startSession(testUser);
  useOrdersStore.setState({ orders: [makeOrder()] });
});

describe('ConfirmationPage', () => {
  it('shows the order and where to go next', () => {
    renderAt(<ConfirmationPage />, '/checkout/confirmation/PS-1', { route });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your order is placed' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Order PS-1/)).toBeInTheDocument();
    expect(screen.getAllByText('$25.00')).toHaveLength(2);
    expect(screen.getByText(/January 25, 2026/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to My Orders' })).toHaveAttribute(
      'href',
      '/profile/orders',
    );
    expect(screen.getByRole('link', { name: 'Keep shopping' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });

  it('shows a not-found page for an unknown order', () => {
    renderAt(<ConfirmationPage />, '/checkout/confirmation/unknown', { route });
    expect(screen.getByText("We can't find that order")).toBeInTheDocument();
    expect(document.title).toContain('Order not found');
  });
});
