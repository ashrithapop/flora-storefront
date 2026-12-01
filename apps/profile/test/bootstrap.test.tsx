import { screen } from '@testing-library/react';
import { readSavedUser, runBootstrap } from '../../../jest/utils';

jest.mock('../src/App', () => ({ __esModule: true, default: () => 'Profile app' }));

const load = () => import('../src/bootstrap');

describe('Profile bootstrap', () => {
  it('shows the app without logging anyone in during production', async () => {
    await runBootstrap(load, { url: '/profile/orders' });
    expect(await screen.findByText('Profile app')).toBeInTheDocument();
    expect(readSavedUser()).toBeNull();
  });

  it('logs in the sample customer in development', async () => {
    await runBootstrap(load, { url: '/profile', dev: true });
    expect(await screen.findByText('Profile app')).toBeInTheDocument();
    expect(readSavedUser()).toMatchObject({ id: 'standalone-dev' });
  });

  it('shows a notice for pages in other apps', async () => {
    await runBootstrap(load, { url: '/categories' });
    expect(await screen.findByText('This page is in another app')).toBeInTheDocument();
  });
});
