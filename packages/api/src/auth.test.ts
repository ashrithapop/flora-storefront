import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RESET_ATTEMPTS,
  RESET_MINUTES,
  logIn,
  requestPasswordReset,
  resetPassword,
  signUp,
} from './auth.js';

const PASSWORD = '  spaced pass phrase ';
const NEW_PASSWORD = 'a different phrase';
const sam = { name: 'Sam', username: 'Sam.Lee', email: 'Sam@Example.com', password: PASSWORD };

async function requestCode(identifier: string): Promise<string> {
  const result = await requestPasswordReset(identifier);
  if (!result.ok) throw new Error(result.message);
  return result.demoCode;
}

function allStorage(): string {
  return JSON.stringify({ ...window.localStorage });
}

beforeEach(() => window.localStorage.clear());

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('accounts', () => {
  it('signs up and logs in without exposing the password', async () => {
    const created = await signUp(sam);
    expect(created).toMatchObject({ ok: true, user: { username: 'Sam.Lee', name: 'Sam' } });
    expect(await logIn('SAM.LEE', PASSWORD)).toEqual(created);
    expect(JSON.stringify(created)).not.toMatch(/password|salt|hash/i);
    expect(allStorage()).not.toContain('spaced pass phrase');
  });

  it('does not trim passwords', async () => {
    await signUp(sam);
    expect((await logIn('Sam.Lee', PASSWORD.trim())).ok).toBe(false);
  });

  it('rejects duplicates in a different letter case', async () => {
    await signUp(sam);
    expect(await signUp({ ...sam, username: 'SAM.lee', email: 'new@example.com' })).toMatchObject({
      ok: false,
      field: 'username',
    });
    expect(await signUp({ ...sam, username: 'other', email: 'sam@example.COM' })).toMatchObject({
      ok: false,
      field: 'email',
    });
  });

  it('creates only one account when two sign-ups overlap', async () => {
    const results = await Promise.all([signUp(sam), signUp(sam)]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem('flora.accounts') ?? '')).toHaveLength(1);
  });

  it('hashes the same password differently for each account', async () => {
    await signUp(sam);
    await signUp({ ...sam, username: 'other', email: 'other@example.com' });
    const accounts = JSON.parse(window.localStorage.getItem('flora.accounts') ?? '') as {
      password: { hash: string; salt: string; iterations: number };
    }[];
    expect(accounts[0]?.password.hash).not.toBe(accounts[1]?.password.hash);
    expect(accounts[0]?.password.salt).toHaveLength(32);
    expect(accounts[0]?.password.iterations).toBe(600_000);
  });

  it('uses the same error for an unknown username and a wrong password', async () => {
    await signUp(sam);
    const unknown = await logIn('nobody', PASSWORD);
    expect(unknown).toEqual({ ok: false, message: 'Incorrect username or password.' });
    expect(await logIn('Sam.Lee', 'wrong password')).toEqual(unknown);
  });

  it.each([
    ['name', { name: ' ' }],
    ['username', { username: 'ab' }],
    ['username', { username: 'sam@example' }],
    ['email', { email: 'not-an-email' }],
    ['password', { password: 'short' }],
    ['password', { password: 'x'.repeat(129) }],
  ])('checks the %s field', async (field, change) => {
    expect(await signUp({ ...sam, ...change })).toMatchObject({ ok: false, field });
  });
});

describe('password reset', () => {
  beforeEach(async () => {
    await signUp(sam);
  });

  it('changes the password with a code, using the email in any letter case', async () => {
    const code = await requestCode('SAM@example.com');
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(allStorage()).not.toContain(code);
    const details = {
      identifier: 'sam.lee',
      code: ` ${code.toLowerCase()} `,
      password: NEW_PASSWORD,
    };
    expect(await resetPassword(details)).toEqual({ ok: true });
    expect((await logIn('Sam.Lee', PASSWORD)).ok).toBe(false);
    expect((await logIn('Sam.Lee', NEW_PASSWORD)).ok).toBe(true);
  });

  it('accepts each code only once', async () => {
    const code = await requestCode('Sam.Lee');
    const details = { identifier: 'Sam.Lee', code, password: NEW_PASSWORD };
    const results = await Promise.all([resetPassword(details), resetPassword(details)]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect((await resetPassword(details)).ok).toBe(false);
  });

  it('replaces the old code with a new one', async () => {
    const oldCode = await requestCode('Sam.Lee');
    const newCode = await requestCode('Sam.Lee');
    const details = { identifier: 'Sam.Lee', password: NEW_PASSWORD };
    expect((await resetPassword({ ...details, code: oldCode })).ok).toBe(false);
    expect((await resetPassword({ ...details, code: newCode })).ok).toBe(true);
  });

  it('rejects an expired code', async () => {
    const code = await requestCode('Sam.Lee');
    const later = Date.now() + RESET_MINUTES * 60_000;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    const details = { identifier: 'Sam.Lee', code, password: NEW_PASSWORD };
    expect((await resetPassword(details)).ok).toBe(false);
  });

  it('blocks the correct code after too many wrong ones', async () => {
    const code = await requestCode('Sam.Lee');
    const details = { identifier: 'Sam.Lee', password: NEW_PASSWORD };
    for (let i = 0; i < RESET_ATTEMPTS; i += 1) {
      expect((await resetPassword({ ...details, code: 'WRONG' })).ok).toBe(false);
    }
    expect((await resetPassword({ ...details, code })).ok).toBe(false);
    expect((await logIn('Sam.Lee', PASSWORD)).ok).toBe(true);
  });

  it('does not use up an attempt when the new password is too short', async () => {
    const code = await requestCode('Sam.Lee');
    const details = { identifier: 'Sam.Lee', code };
    for (let i = 0; i < RESET_ATTEMPTS; i += 1) {
      const result = await resetPassword({ ...details, password: 'short' });
      expect(result).toMatchObject({ ok: false, field: 'password' });
    }
    expect((await resetPassword({ ...details, password: NEW_PASSWORD })).ok).toBe(true);
  });

  it('treats unknown accounts the same way, without saving a code', async () => {
    const code = await requestCode('nobody');
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(window.localStorage.getItem('flora.passwordResets')).toBeNull();
    const unknown = await resetPassword({ identifier: 'nobody', code, password: NEW_PASSWORD });
    await requestCode('Sam.Lee');
    const wrong = { identifier: 'Sam.Lee', code: 'WRONG', password: NEW_PASSWORD };
    expect(unknown).toEqual(await resetPassword(wrong));
  });
});

describe('when something is unavailable', () => {
  it.each(['{broken', '{}', '[null, {"id": 1}]'])('ignores corrupt accounts: %s', async (text) => {
    window.localStorage.setItem('flora.accounts', text);
    expect((await logIn('Sam.Lee', PASSWORD)).ok).toBe(false);
    expect((await signUp(sam)).ok).toBe(true);
  });

  it('explains when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const result = await signUp(sam);
    expect(result).toMatchObject({
      ok: false,
      message: expect.stringContaining('browser storage') as string,
    });
  });

  it('explains when Web Crypto is missing', async () => {
    vi.stubGlobal('crypto', {});
    const message = expect.stringContaining('secure connection') as string;
    expect(await signUp(sam)).toMatchObject({ ok: false, message });
    expect(await logIn('nobody', PASSWORD)).toMatchObject({ ok: false, message });
    expect(await requestPasswordReset('nobody')).toMatchObject({ ok: false, message });
  });
});
