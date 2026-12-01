import { getProducts } from '@flora/api';
import { startSession, useFavouritesStore } from '@flora/store';
import { screen } from '@testing-library/react';
import { makeProduct, renderAt, testUser } from '../../../../jest/utils';
import { FavouritesPage } from '../../src/pages/FavouritesPage';

jest.mock('@flora/api', () => ({ getProducts: jest.fn() }));
const getProductsMock = jest.mocked(getProducts);

beforeEach(() => {
  startSession(testUser);
  getProductsMock.mockResolvedValue([
    makeProduct(),
    makeProduct({ id: 'test-lily', name: 'Test Lily' }),
  ]);
});

describe('FavouritesPage', () => {
  it('shows a message when there are no favourites', async () => {
    renderAt(<FavouritesPage />);
    expect(screen.getByText('Loading flowers…')).toBeInTheDocument();
    expect(await screen.findByText('No favourites yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find flowers you love' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });

  it('shows only favourites that are still sold, and can remove them', async () => {
    useFavouritesStore.getState().toggle('test-rose');
    useFavouritesStore.getState().toggle('discontinued');
    const { user } = renderAt(<FavouritesPage />);
    const heart = await screen.findByRole('button', { name: 'Favourite Test Rose' });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.click(heart);
    expect(screen.getByText('No favourites yet')).toBeInTheDocument();
  });

  it('can try again if flowers fail to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getProductsMock.mockRejectedValueOnce(new Error('Failed'));
    const { user } = renderAt(<FavouritesPage />);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No favourites yet')).toBeInTheDocument();
  });
});
