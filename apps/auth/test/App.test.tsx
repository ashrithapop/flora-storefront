import { startSession } from '@flora/store';
import { screen } from '@testing-library/react';
import { currentUrl, renderAt, testUser } from '../../../jest/utils';
import App from '../src/App';

const route = '/auth/*';

describe('Auth App', () => {
  it.each([
    ['/auth/login', 'Log in'],
    ['/auth/signup', 'Sign up'],
    ['/auth/forgot-password', 'Forgot password?'],
    ['/auth/reset-password', 'Reset password'],
    ['/auth/unknown', "We can't find that page"],
  ])('shows the right page at %s', (url, title) => {
    renderAt(<App />, url, { route });
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });

  it('redirects /auth to login and keeps next', () => {
    renderAt(<App />, '/auth?next=/checkout', { route });
    expect(currentUrl()).toBe('/auth/login?next=%2Fcheckout');
  });

  it.each([
    ['/auth/login?next=/checkout', '/checkout'],
    ['/auth/signup', '/'],
    ['/auth/login?next=https://example.com', '/'],
  ])('sends logged-in customers from %s to %s', (url, destination) => {
    startSession(testUser);
    renderAt(<App />, url, { route });
    expect(currentUrl()).toBe(destination);
  });
});
