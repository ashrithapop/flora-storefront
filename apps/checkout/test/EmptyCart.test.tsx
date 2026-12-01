import { screen } from '@testing-library/react';
import { renderAt } from '../../../jest/utils';
import { EmptyCart } from '../src/EmptyCart';

describe('EmptyCart', () => {
  it('shows a message and a link to the flowers', () => {
    renderAt(<EmptyCart />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Your cart is empty' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop all flowers' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });
});
