import { startSession } from '@flora/store';
import { screen } from '@testing-library/react';
import { currentUrl, renderAt, testUser } from '../../../jest/utils';
import App from '../src/App';

jest.mock('../src/pages/CartPage', () => ({ CartPage: () => 'Cart page' }));
jest.mock('../src/pages/CheckoutPage', () => ({ CheckoutPage: () => 'Checkout page' }));
jest.mock('../src/pages/ConfirmationPage', () => ({
  ConfirmationPage: () => 'Confirmation page',
}));

const route = '/checkout/*';

describe('Checkout App', () => {
  it.each([
    ['/checkout/cart', 'Cart page'],
    ['/checkout/unknown', "We can't find that page"],
  ])('lets guests open %s', (url, text) => {
    renderAt(<App />, url, { route });
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it.each(['/checkout', '/checkout/confirmation/PS-1'])('sends guests from %s to login', (url) => {
    renderAt(<App />, url, { route });
    expect(currentUrl()).toBe(`/auth/login?next=${encodeURIComponent(url)}`);
  });

  it.each([
    ['/checkout', 'Checkout page'],
    ['/checkout/confirmation/PS-1', 'Confirmation page'],
  ])('lets logged-in customers open %s', (url, text) => {
    startSession(testUser);
    renderAt(<App />, url, { route });
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
