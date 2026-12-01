import { screen } from '@testing-library/react';
import { readSavedUser, runBootstrap } from '../../../jest/utils';

jest.mock('../src/App', () => ({ __esModule: true, default: () => 'Checkout app' }));

const load = () => import('../src/bootstrap');

describe('Checkout bootstrap', () => {
  it('shows the app without logging anyone in during production', async () => {
    await runBootstrap(load, { url: '/checkout/cart' });
    expect(await screen.findByText('Checkout app')).toBeInTheDocument();
    expect(readSavedUser()).toBeNull();
  });

  it('logs in the sample customer in development', async () => {
    await runBootstrap(load, { url: '/checkout', dev: true });
    expect(await screen.findByText('Checkout app')).toBeInTheDocument();
    expect(readSavedUser()).toMatchObject({ id: 'standalone-dev' });
  });

  it('shows a notice for pages in other apps', async () => {
    await runBootstrap(load, { url: '/profile' });
    expect(await screen.findByText('This page is in another app')).toBeInTheDocument();
  });
});
