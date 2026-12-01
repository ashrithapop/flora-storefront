import { startSession, useFavouritesStore, useOrdersStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { makeOrder, renderAt, testUser } from '../../../../jest/utils';
import { OverviewPage } from '../../src/pages/OverviewPage';

describe('OverviewPage', () => {
  it('shows the customer, and links to their favourites and orders', () => {
    startSession(testUser);
    useFavouritesStore.getState().toggle('test-rose');
    useFavouritesStore.getState().toggle('test-lily');
    useOrdersStore.setState({ orders: [makeOrder()] });
    renderAt(<OverviewPage />);

    expect(screen.getByRole('heading', { name: 'Test User' })).toBeInTheDocument();
    expect(screen.getByText('test.user')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('January 15, 2026')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Favourites.*2 saved/ })).toHaveAttribute(
      'href',
      '/profile/favourites',
    );
    expect(screen.getByRole('link', { name: /My Orders.*1 order$/ })).toHaveAttribute(
      'href',
      '/profile/orders',
    );
  });

  it('shows nothing to guests, because RequireLogin redirects them', () => {
    renderAt(<OverviewPage />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
