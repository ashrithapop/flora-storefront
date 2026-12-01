import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { useNext } from '../src/useNext';

function readNext(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );
  return renderHook(() => useNext(), { wrapper }).result.current;
}

describe('useNext', () => {
  it('returns a safe destination, including its query', () => {
    const next = '/categories?q=rose';
    expect(readNext(`/auth/login?next=${encodeURIComponent(next)}`)).toEqual({
      destination: next,
      next,
    });
  });

  it.each(['', '?next=/', '?next=https://example.com', '?next=//example.com', '?next=/auth/login'])(
    'uses Home and leaves next out of links for "%s"',
    (search) => {
      expect(readNext(`/auth/login${search}`)).toEqual({ destination: '/', next: undefined });
    },
  );
});
