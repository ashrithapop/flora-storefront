import { screen } from '@testing-library/react';
import { runBootstrap } from '../../../jest/utils';

// useLocation only works inside a router, so this mock also checks for one.
jest.mock('../src/App', () => ({
  App: () => {
    const { useLocation } = jest.requireActual<typeof import('react-router')>('react-router');
    return `Shell app at ${useLocation().pathname}`;
  },
}));

describe('Shell bootstrap', () => {
  it('shows the app inside the router', async () => {
    await runBootstrap(() => import('../src/bootstrap'), { url: '/profile' });
    expect(await screen.findByText('Shell app at /profile')).toBeInTheDocument();
  });
});
