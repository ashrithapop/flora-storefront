import { startSession, useSessionStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { currentUrl, renderAt, testUser } from '../../../../jest/utils';
import { Sidebar } from '../../src/components/Sidebar';

describe('Sidebar', () => {
  it('links to each tab and highlights the current one', () => {
    renderAt(<Sidebar />, '/categories/roses');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'My Profile' })).toHaveAttribute('href', '/profile');
    expect(screen.getByRole('link', { name: 'Categories' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('expands and collapses the profile links', async () => {
    const { user } = renderAt(<Sidebar />);
    const toggle = screen.getByRole('button', { name: 'My Profile sections' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Favourites' })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Favourites' })).toHaveAttribute(
      'href',
      '/profile/favourites',
    );
    expect(screen.getByRole('link', { name: 'My Orders' })).toHaveAttribute(
      'href',
      '/profile/orders',
    );

    await user.click(toggle);
    expect(screen.queryByRole('link', { name: 'Favourites' })).not.toBeInTheDocument();
  });

  it('expands the profile links when My Profile opens', async () => {
    const { user } = renderAt(<Sidebar />);
    await user.click(screen.getByRole('link', { name: 'My Profile' }));
    expect(screen.getByRole('link', { name: 'My Orders' })).toBeInTheDocument();
  });

  it('shows guests login and sign-up links that return to the same page', () => {
    renderAt(<Sidebar />, '/checkout/cart');
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Fcheckout%2Fcart',
    );
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      '/auth/signup?next=%2Fcheckout%2Fcart',
    );
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('logs out, stays on the page and moves focus to its content', async () => {
    startSession(testUser);
    const { user } = renderAt(
      <>
        <Sidebar />
        <main id="main" tabIndex={-1} />
      </>,
      '/categories',
    );
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    expect(useSessionStore.getState().user).toBeNull();
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
    expect(currentUrl()).toBe('/categories');
  });

  it('closes the mobile menu after a link is selected or the customer logs out', async () => {
    const onNavigate = jest.fn();
    startSession(testUser);
    const { user } = renderAt(<Sidebar onNavigate={onNavigate} />);
    await user.click(screen.getByRole('link', { name: 'Categories' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    expect(onNavigate).toHaveBeenCalledTimes(2);
  });
});
