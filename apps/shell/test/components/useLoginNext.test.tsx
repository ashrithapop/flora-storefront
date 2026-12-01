import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { useLoginNext } from '../../src/components/useLoginNext';

function readNext(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );
  return renderHook(() => useLoginNext(), { wrapper }).result.current;
}

describe('useLoginNext', () => {
  it.each([
    ['/checkout/cart', '/checkout/cart'],
    ['/categories?q=rose', '/categories?q=rose'],
    ['/authors', '/authors'],
  ])('returns to the current page from %s', (url, next) => {
    expect(readNext(url)).toBe(next);
  });

  it.each(['/auth', '/auth/login', '/auth/signup'])('keeps the saved next on %s', (path) => {
    expect(readNext(`${path}?next=/checkout`)).toBe('/checkout');
  });

  it.each(['/', '/auth/login', '/auth/login?next=https://example.com'])(
    'leaves next out on %s',
    (url) => {
      expect(readNext(url)).toBeUndefined();
    },
  );
});
