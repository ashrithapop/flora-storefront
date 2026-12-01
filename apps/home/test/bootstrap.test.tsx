import { screen } from '@testing-library/react';
import { runBootstrap } from '../../../jest/utils';

jest.mock('../src/App', () => ({ __esModule: true, default: () => 'Home app' }));

const load = () => import('../src/bootstrap');

describe('Home bootstrap', () => {
  it('shows the app at /', async () => {
    await runBootstrap(load, { url: '/' });
    expect(await screen.findByText('Home app')).toBeInTheDocument();
  });

  it('shows a notice for every other path', async () => {
    await runBootstrap(load, { url: '/categories' });
    expect(await screen.findByText('This page is in another app')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Home' })).toHaveAttribute('href', '/');
  });
});
