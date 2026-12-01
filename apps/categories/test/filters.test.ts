import { occasionLabels, readFilters, sortLabels } from '../src/filters';

const read = (search: string) => readFilters(new URLSearchParams(search));

describe('readFilters', () => {
  it('uses defaults when there are no filters', () => {
    expect(read('')).toEqual({ query: '', occasion: undefined, sort: 'featured' });
  });

  it('reads filters and trims the search', () => {
    expect(read('q=%20red%20rose%20&occasion=birthday&sort=price-asc')).toEqual({
      query: 'red rose',
      occasion: 'birthday',
      sort: 'price-asc',
    });
  });

  // "toString" is on every object, so a check that uses `in` would allow it.
  it.each(['unknown', 'toString', ''])('ignores the unknown value "%s"', (value) => {
    expect(read(`occasion=${value}&sort=${value}`)).toMatchObject({
      occasion: undefined,
      sort: 'featured',
    });
  });

  it.each(Object.keys(occasionLabels))('allows the occasion %s', (occasion) => {
    expect(read(`occasion=${occasion}`).occasion).toBe(occasion);
  });

  it.each(Object.keys(sortLabels))('allows sorting by %s', (sort) => {
    expect(read(`sort=${sort}`).sort).toBe(sort);
  });
});
