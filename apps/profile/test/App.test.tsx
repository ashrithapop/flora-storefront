import { endSession, startSession } from '@flora/store';
import { act, screen } from '@testing-library/react';
import { currentUrl, renderAt, testUser } from '../../../jest/utils';
import App from '../src/App';

jest.mock('../src/pages/OverviewPage', () => ({ OverviewPage: () => 'Overview page' }));
jest.mock('../src/pages/FavouritesPage', () => ({ FavouritesPage: () => 'Favourites page' }));
jest.mock('../src/pages/OrdersPage', () => ({ OrdersPage: () => 'Orders page' }));
jest.mock('../src/pages/OrderPage', () => ({ OrderPage: () => 'Order page' }));

const route = '/profile/*';

describe('Profile App', () => {
  it.each(['/profile', '/profile/favourites', '/profile/orders/PS-1'])(
    'sends guests from %s to login',
    (url) => {
      renderAt(<App />, url, { route });
      expect(currentUrl()).toBe(`/auth/login?next=${encodeURIComponent(url)}`);
    },
  );

  it.each([
    ['/profile', 'Overview page'],
    ['/profile/favourites', 'Favourites page'],
    ['/profile/orders', 'Orders page'],
    ['/profile/orders/PS-1', 'Order page'],
    ['/profile/unknown', "We can't find that page"],
  ])('shows logged-in customers the right page at %s', (url, text) => {
    startSession(testUser);
    renderAt(<App />, url, { route });
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('highlights only the current section', async () => {
    startSession(testUser);
    const { user } = renderAt(<App />, '/profile', { route });
    const overview = screen.getByRole('link', { name: 'Overview' });
    const orders = screen.getByRole('link', { name: 'My Orders' });
    expect(overview).toHaveAttribute('aria-current', 'page');
    await user.click(orders);
    expect(orders).toHaveAttribute('aria-current', 'page');
    expect(overview).not.toHaveAttribute('aria-current');
  });

  it('does not pass on the last page after logout', () => {
    startSession(testUser);
    renderAt(<App />, '/profile/orders/PS-1', { route });
    act(() => endSession());
    expect(currentUrl()).toBe('/auth/login');
  });
});
