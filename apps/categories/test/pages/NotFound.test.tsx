import { screen } from '@testing-library/react';
import { renderAt } from '../../../../jest/utils';
import { NotFound } from '../../src/pages/NotFound';

describe('NotFound', () => {
  it('shows its title and a link to all flowers', () => {
    renderAt(<NotFound title="We can't find that flower" />);
    expect(
      screen.getByRole('heading', { level: 1, name: "We can't find that flower" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all flowers' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(document.title).toContain('Not found');
  });
});
