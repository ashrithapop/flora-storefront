import { screen } from '@testing-library/react';
import { readSavedUser, runBootstrap, saveSession, testUser } from '../../../jest/utils';

jest.mock('../src/App', () => ({ __esModule: true, default: () => 'Auth app' }));

const load = () => import('../src/bootstrap');

describe('Auth bootstrap', () => {
  it('shows the app at its base path', async () => {
    await runBootstrap(load, { url: '/auth/login' });
    expect(await screen.findByText('Auth app')).toBeInTheDocument();
  });

  it('shows a notice for pages in other apps', async () => {
    await runBootstrap(load, { url: '/profile' });
    expect(await screen.findByText('This page is in another app')).toBeInTheDocument();
  });

  it('logs out in development, so the guest pages stay available', async () => {
    saveSession(testUser);
    await runBootstrap(load, { url: '/auth/login', dev: true });
    await screen.findByText('Auth app');
    expect(readSavedUser()).toBeNull();
  });

  it('keeps the session in production', async () => {
    saveSession(testUser);
    await runBootstrap(load, { url: '/auth/login' });
    await screen.findByText('Auth app');
    expect(readSavedUser()).toEqual(testUser);
  });
});
