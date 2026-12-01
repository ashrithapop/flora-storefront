import { screen } from '@testing-library/react';
import { renderAt } from '../../../jest/utils';
import App from '../src/App';

jest.mock('../src/pages/CataloguePage', () => ({ CataloguePage: () => 'Catalogue page' }));
jest.mock('../src/pages/ProductPage', () => ({ ProductPage: () => 'Product page' }));

describe('Categories App', () => {
  it.each([
    ['/categories', 'Catalogue page'],
    ['/categories/roses', 'Catalogue page'],
    ['/categories/product/test-rose', 'Product page'],
    ['/categories/a/b/c', "We can't find that page"],
  ])('shows the right page at %s', (url, text) => {
    renderAt(<App />, url, { route: '/categories/*' });
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
