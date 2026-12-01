import { getCategories, getProducts } from '@flora/api';
import { screen, waitFor } from '@testing-library/react';
import { currentUrl, makeProduct, renderAt, testCategory } from '../../../../jest/utils';
import { CataloguePage } from '../../src/pages/CataloguePage';

jest.mock('@flora/api', () => ({ getCategories: jest.fn(), getProducts: jest.fn() }));
const getCategoriesMock = jest.mocked(getCategories);
const getProductsMock = jest.mocked(getProducts);

const route = '/categories/:slug?';

beforeEach(() => {
  getCategoriesMock.mockResolvedValue([testCategory]);
  getProductsMock.mockResolvedValue([makeProduct()]);
});

describe('CataloguePage', () => {
  it('shows a loading message, then categories and flowers', async () => {
    renderAt(<CataloguePage />, '/categories', { route });
    expect(screen.getByText('Loading categories…')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /^Test Rose/ })).toBeInTheDocument();
    expect(screen.getByText('1 flower')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Roses/ })).toHaveAttribute(
      'href',
      '/categories/roses',
    );
  });

  it('shows only flowers from the category in the URL', async () => {
    renderAt(<CataloguePage />, '/categories/roses', { route });
    expect(await screen.findByRole('heading', { level: 1, name: 'Roses' })).toBeInTheDocument();
    expect(await screen.findByText('1 flower')).toBeInTheDocument();
    expect(getProductsMock).toHaveBeenCalledWith(expect.objectContaining({ category: 'roses' }));
    expect(screen.getByRole('navigation', { name: 'Flower categories' })).toBeInTheDocument();
  });

  it('shows a not-found page for an unknown category', async () => {
    renderAt(<CataloguePage />, '/categories/unknown', { route });
    expect(await screen.findByText("We can't find that category")).toBeInTheDocument();
    expect(getProductsMock).not.toHaveBeenCalled();
  });

  it('saves filters in the URL and loads matching flowers', async () => {
    const { user } = renderAt(<CataloguePage />, '/categories?q=rose', { route });
    expect(await screen.findByText('1 flower matching “rose”')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Occasion'), 'birthday');
    await user.selectOptions(screen.getByLabelText('Sort by'), 'price-asc');
    expect(currentUrl()).toBe('/categories?q=rose&occasion=birthday&sort=price-asc');
    await waitFor(() =>
      expect(getProductsMock).toHaveBeenLastCalledWith({
        category: undefined,
        query: 'rose',
        occasion: 'birthday',
        sort: 'price-asc',
      }),
    );
    await screen.findByText('1 flower matching “rose”');
  });

  it('clears the search and occasion, but keeps the sort order', async () => {
    const url = '/categories?q=rose&occasion=birthday&sort=name';
    const { user } = renderAt(<CataloguePage />, url, { route });
    await user.click(await screen.findByRole('button', { name: 'Clear filters' }));
    expect(currentUrl()).toBe('/categories?sort=name');
    expect(await screen.findByText('1 flower')).toBeInTheDocument();
  });

  it('shows a message when nothing matches', async () => {
    getProductsMock.mockResolvedValue([]);
    renderAt(<CataloguePage />, '/categories?q=missing', { route });
    expect(await screen.findByText('No flowers found')).toBeInTheDocument();
  });

  it('can try again if flowers fail to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getProductsMock.mockRejectedValueOnce(new Error('Failed'));
    const { user } = renderAt(<CataloguePage />, '/categories', { route });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /^Test Rose/ })).toBeInTheDocument();
  });

  it('can try again if categories fail to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getCategoriesMock.mockRejectedValueOnce(new Error('Failed'));
    const { user } = renderAt(<CataloguePage />, '/categories', { route });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /^Test Rose/ })).toBeInTheDocument();
  });
});
