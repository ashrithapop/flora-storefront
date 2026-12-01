import { getProducts } from '@flora/api';
import { screen, within } from '@testing-library/react';
import { makeProduct, renderAt } from '../../../jest/utils';
import App from '../src/App';

jest.mock('@flora/api', () => ({ getProducts: jest.fn() }));
const getProductsMock = jest.mocked(getProducts);

function makeProducts(count: number, name: string, changes: Parameters<typeof makeProduct>[0]) {
  return Array.from({ length: count }, (_, index) =>
    makeProduct({ id: `${name}-${index}`, name: `${name} ${index}`, ...changes }),
  );
}

describe('Home App', () => {
  it('shows the main banner and occasion links while flowers load', async () => {
    getProductsMock.mockResolvedValue([]);
    renderAt(<App />);
    expect(screen.getByText('Loading flowers…')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop all flowers' })).toHaveAttribute(
      'href',
      '/categories',
    );
    for (const [name, value] of [
      ['Birthday', 'birthday'],
      ['Anniversary', 'anniversary'],
      ['Thank you', 'thank-you'],
      ['Sympathy', 'sympathy'],
    ]) {
      expect(screen.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute(
        'href',
        `/categories?occasion=${value}`,
      );
    }
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(document.title).toContain('Home');
  });

  it('shows up to four flowers in each section, without repeating any', async () => {
    getProductsMock.mockResolvedValue([
      ...makeProducts(5, 'Both', { featured: true, bestseller: true }),
      ...makeProducts(5, 'Popular', { bestseller: true }),
      ...makeProducts(1, 'Other', {}),
    ]);
    renderAt(<App />);
    const featured = await screen.findByRole('region', { name: 'Featured flowers' });
    const bestsellers = screen.getByRole('region', { name: 'Bestsellers' });
    const names = (section: HTMLElement) =>
      within(section)
        .getAllByRole('button', { name: /^Favourite/ })
        .map((button) => button.getAttribute('aria-label')?.replace('Favourite ', ''));

    expect(names(featured)).toEqual(['Both 0', 'Both 1', 'Both 2', 'Both 3']);
    expect(names(bestsellers)).toEqual(['Both 4', 'Popular 0', 'Popular 1', 'Popular 2']);
  });

  it('leaves out empty sections', async () => {
    getProductsMock.mockResolvedValue(makeProducts(1, 'Featured', { featured: true }));
    renderAt(<App />);
    expect(await screen.findByRole('region', { name: 'Featured flowers' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Bestsellers' })).not.toBeInTheDocument();
  });

  it('can try again if flowers fail to load', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getProductsMock
      .mockRejectedValueOnce(new Error('Failed'))
      .mockResolvedValueOnce(makeProducts(1, 'Featured', { featured: true }));
    const { user } = renderAt(<App />);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Featured flowers' })).toBeInTheDocument();
  });
});
