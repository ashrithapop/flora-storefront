import { screen } from '@testing-library/react';
import { runBootstrap } from '../../../jest/utils';

jest.mock('../src/App', () => ({ __esModule: true, default: () => 'Categories app' }));

const load = () => import('../src/bootstrap');

describe('Categories bootstrap', () => {
  it.each(['/categories', '/categories/roses'])('shows the app at %s', async (url) => {
    await runBootstrap(load, { url });
    expect(await screen.findByText('Categories app')).toBeInTheDocument();
  });

  it('shows a notice for pages in other apps', async () => {
    await runBootstrap(load, { url: '/profile' });
    expect(await screen.findByText('This page is in another app')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });
});
