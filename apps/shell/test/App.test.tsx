import { screen, within } from '@testing-library/react';
import { currentUrl, renderAt } from '../../../jest/utils';
import { App } from '../src/App';

// The remotes aren't installed packages, so these mocks must be virtual.
jest.mock('flora_home/App', () => ({ __esModule: true, default: () => 'Home remote' }), {
  virtual: true,
});
jest.mock(
  'flora_categories/App',
  () => ({ __esModule: true, default: () => 'Categories remote' }),
  { virtual: true },
);
jest.mock('flora_profile/App', () => ({ __esModule: true, default: () => 'Profile remote' }), {
  virtual: true,
});
jest.mock('flora_checkout/App', () => ({ __esModule: true, default: () => 'Checkout remote' }), {
  virtual: true,
});
jest.mock('flora_auth/App', () => ({ __esModule: true, default: () => 'Auth remote' }), {
  virtual: true,
});

describe('Shell App', () => {
  it.each([
    ['/', 'Home remote'],
    ['/categories/roses', 'Categories remote'],
    ['/profile/orders', 'Profile remote'],
    ['/checkout/cart', 'Checkout remote'],
    ['/auth/login', 'Auth remote'],
    ['/unknown', "We can't find that page"],
  ])('shows the right app at %s', async (url, text) => {
    renderAt(<App />, url);
    expect(await within(screen.getByRole('main')).findByText(text)).toBeInTheDocument();
  });

  it('has a header, a sidebar and a link to skip to the main content', async () => {
    renderAt(<App />);
    await screen.findByText('Home remote');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });

  it('opens a new page at the top and moves focus to it', async () => {
    const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const { user } = renderAt(<App />);
    await screen.findByText('Home remote');
    expect(scroll).not.toHaveBeenCalled();

    const sidebar = within(screen.getByRole('complementary'));
    await user.click(sidebar.getByRole('link', { name: 'Categories' }));
    expect(await screen.findByText('Categories remote')).toBeInTheDocument();
    expect(scroll).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('does not scroll or move focus to the page when only the search changes', async () => {
    const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const { user } = renderAt(<App />, '/categories');
    await screen.findByText('Categories remote');
    await user.type(screen.getByRole('searchbox'), 'rose{Enter}');
    expect(currentUrl()).toBe('/categories?q=rose');
    expect(scroll).not.toHaveBeenCalled();
    expect(screen.getByRole('main')).not.toHaveFocus();
  });
});
