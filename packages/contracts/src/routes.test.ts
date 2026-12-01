import { describe, expect, it } from 'vitest';
import { paths, safeNext } from './routes.js';

const ORIGIN = 'http://localhost:3000';

describe('safeNext', () => {
  it.each([
    '/',
    '/checkout',
    '/profile/orders/PS-1',
    '/categories?q=red%20rose&sort=name',
    '/categories#flowers',
    '/authors',
    '/categories?q=//example.com',
  ])('allows %s', (value) => {
    expect(safeNext(value, ORIGIN)).toBe(value);
  });

  it.each([
    null,
    undefined,
    '',
    'checkout',
    'https://example.com',
    'http://localhost:3000/checkout',
    '//example.com',
    '///example.com',
    '/\\example.com',
    '\\\\example.com',
    '/\t/example.com',
    '/\n/example.com',
    '/.//example.com',
    '/checkout/..//example.com',
    '/%2e//example.com',
    'javascript:alert(1)',
    '/%E0%A4%A',
  ])('rejects %j', (value) => {
    expect(safeNext(value, ORIGIN)).toBe('/');
  });

  it.each([
    '/auth',
    '/auth/login',
    '/auth/login?next=/checkout',
    '/AUTH/login',
    '/%61uth/login',
    '/checkout/../auth/login',
  ])('rejects the auth page %s', (value) => {
    expect(safeNext(value, ORIGIN)).toBe('/');
  });
});

describe('auth paths', () => {
  it('keeps the whole destination, including its query', () => {
    const next = '/categories?q=rose&sort=name';
    const url = new URL(paths.login(next), ORIGIN);
    expect(url.pathname).toBe('/auth/login');
    expect(url.searchParams.get('next')).toBe(next);
  });

  it('leaves out an empty destination', () => {
    expect(paths.signUp()).toBe('/auth/signup');
  });
});
