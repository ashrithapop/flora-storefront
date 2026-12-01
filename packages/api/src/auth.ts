import { toCalendarDate } from '@flora/contracts';
import type { AuthUser } from '@flora/contracts';

/**
 * DEMO ONLY. Accounts are saved in this browser, so anyone who can use it can
 * read or change them. A real shop must do all of this on a server.
 *
 * Each app bundles its own copy of this package, so don't keep any state in
 * memory here. Read storage on every call instead.
 */

export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const RESET_CODE_LENGTH = 8;
export const RESET_MINUTES = 15;
export const RESET_ATTEMPTS = 5;

const ACCOUNTS_KEY = 'flora.accounts';
const RESETS_KEY = 'flora.passwordResets';
const ITERATIONS = 600_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 32 characters, without 0, 1, I and O because they are easy to mix up.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type AuthField = 'name' | 'username' | 'email' | 'identifier' | 'code' | 'password';

export interface AuthFailure {
  ok: false;
  message: string;
  /** Set when the message is about one field. */
  field?: AuthField;
}

export type AuthResult<T> = ({ ok: true } & T) | AuthFailure;

export interface SignUpDetails {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface ResetPasswordDetails {
  /** Username or email. */
  identifier: string;
  code: string;
  password: string;
}

interface SecretHash {
  salt: string;
  hash: string;
  iterations: number;
}

interface Account extends AuthUser {
  password: SecretHash;
}

interface PasswordReset {
  accountId: string;
  code: SecretHash;
  expiresAt: number;
  attemptsLeft: number;
}

function fail(message: string, field?: AuthField): AuthFailure {
  return field ? { ok: false, message, field } : { ok: false, message };
}

const loginFailure = () => fail('Incorrect username or password.');
const resetFailure = () =>
  fail("That code doesn't work for this account. Check your details or request a new code.");

/** An error with a message that is safe to show to the customer. */
class UnavailableError extends Error {}

function requireCrypto(): Crypto {
  // Browsers only provide crypto.subtle on HTTPS and localhost.
  const webCrypto = globalThis.crypto as Crypto | undefined;
  if (!webCrypto || !(webCrypto.subtle as SubtleCrypto | undefined)) {
    throw new UnavailableError('Accounts need a secure connection. Use HTTPS or localhost.');
  }
  return webCrypto;
}

function storageError(): UnavailableError {
  return new UnavailableError(
    'Accounts need browser storage. Allow storage for this site, then try again.',
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSecretHash(value: unknown): value is SecretHash {
  return (
    isRecord(value) &&
    typeof value.salt === 'string' &&
    typeof value.hash === 'string' &&
    Number.isInteger(value.iterations) &&
    (value.iterations as number) > 0
  );
}

function isAccount(value: unknown): value is Account {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.username === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.memberSince === 'string' &&
    isSecretHash(value.password)
  );
}

function isPasswordReset(value: unknown): value is PasswordReset {
  return (
    isRecord(value) &&
    typeof value.accountId === 'string' &&
    isSecretHash(value.code) &&
    typeof value.expiresAt === 'number' &&
    typeof value.attemptsLeft === 'number'
  );
}

function readList<T>(key: string, isItem: (value: unknown) => value is T): T[] {
  let text: string | null;
  try {
    text = window.localStorage.getItem(key);
  } catch {
    throw storageError();
  }
  if (text === null) return [];
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) ? value.filter(isItem) : [];
  } catch {
    return [];
  }
}

function writeList(key: string, value: unknown[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw storageError();
  }
}

const readAccounts = () => readList(ACCOUNTS_KEY, isAccount);
const readResets = () => readList(RESETS_KEY, isPasswordReset);

function sameText(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Usernames can't contain "@", so one value can't match two accounts. */
function findAccount(accounts: Account[], identifier: string): Account | undefined {
  const value = identifier.trim();
  return accounts.find(
    (account) => sameText(account.username, value) || sameText(account.email, value),
  );
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function derive(secret: string, saltHex: string, iterations: number): Promise<string> {
  const { subtle } = requireCrypto();
  const key = await subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

async function hashSecret(secret: string): Promise<SecretHash> {
  const salt = toHex(requireCrypto().getRandomValues(new Uint8Array(16)));
  return { salt, hash: await derive(secret, salt, ITERATIONS), iterations: ITERATIONS };
}

async function matchesSecret(secret: string, saved: SecretHash): Promise<boolean> {
  return (await derive(secret, saved.salt, saved.iterations)) === saved.hash;
}

function createCode(): string {
  const bytes = requireCrypto().getRandomValues(new Uint8Array(RESET_CODE_LENGTH));
  // 256 divides evenly by 32, so every character is equally likely.
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('');
}

/** Copies only the public fields, so a password hash can never be returned. */
function toUser({ id, username, name, email, memberSince }: Account): AuthUser {
  return { id, username, name, email, memberSince };
}

function checkPassword(password: string): AuthFailure | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return fail(`Use at least ${PASSWORD_MIN_LENGTH} characters.`, 'password');
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return fail(`Use ${PASSWORD_MAX_LENGTH} characters or fewer.`, 'password');
  }
  return null;
}

function checkAvailable(username: string, email: string): AuthFailure | null {
  const accounts = readAccounts();
  if (accounts.some((account) => sameText(account.username, username))) {
    return fail('That username is taken. Choose another one.', 'username');
  }
  if (accounts.some((account) => sameText(account.email, email))) {
    return fail('An account already uses that email. Log in instead.', 'email');
  }
  return null;
}

/** Turns expected problems, such as blocked storage, into a result. */
async function run<T>(action: () => Promise<AuthResult<T>>): Promise<AuthResult<T>> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof UnavailableError) return fail(error.message);
    throw error;
  }
}

export function signUp(details: SignUpDetails): Promise<AuthResult<{ user: AuthUser }>> {
  return run(async () => {
    const name = details.name.trim();
    const username = details.username.trim();
    const email = details.email.trim();

    if (!name) return fail('Enter your name.', 'name');
    if (!USERNAME_PATTERN.test(username)) {
      return fail('Use 3 to 30 letters, numbers, dots, dashes or underscores.', 'username');
    }
    if (!EMAIL_PATTERN.test(email)) return fail('Enter a valid email address.', 'email');
    const problem = checkPassword(details.password) ?? checkAvailable(username, email);
    if (problem) return problem;

    const account: Account = {
      id: requireCrypto().randomUUID(),
      username,
      name,
      email,
      memberSince: toCalendarDate(new Date()),
      password: await hashSecret(details.password),
    };

    // Another tab may have used these details while the password was hashed.
    const conflict = checkAvailable(username, email);
    if (conflict) return conflict;
    writeList(ACCOUNTS_KEY, [...readAccounts(), account]);
    return { ok: true, user: toUser(account) };
  });
}

export function logIn(
  username: string,
  password: string,
): Promise<AuthResult<{ user: AuthUser }>> {
  return run(async () => {
    requireCrypto();
    const name = username.trim();
    const account = readAccounts().find((item) => sameText(item.username, name));
    if (!account || !(await matchesSecret(password, account.password))) return loginFailure();
    return { ok: true, user: toUser(account) };
  });
}

/**
 * Returns the code so the demo can show it, because there is no email service.
 * A real API must email the code and never return it. Unknown accounts get a
 * code that doesn't work, so the response doesn't reveal which accounts exist.
 */
export function requestPasswordReset(
  identifier: string,
): Promise<AuthResult<{ demoCode: string }>> {
  return run(async () => {
    const demoCode = createCode();
    // Hash the code for unknown accounts too, so both cases take as long.
    const code = await hashSecret(demoCode);
    const account = findAccount(readAccounts(), identifier);
    if (account) {
      const reset: PasswordReset = {
        accountId: account.id,
        code,
        expiresAt: Date.now() + RESET_MINUTES * 60_000,
        attemptsLeft: RESET_ATTEMPTS,
      };
      const others = readResets().filter((item) => item.accountId !== account.id);
      writeList(RESETS_KEY, [...others, reset]);
    }
    return { ok: true, demoCode };
  });
}

export function resetPassword({
  identifier,
  code,
  password,
}: ResetPasswordDetails): Promise<AuthResult<object>> {
  return run<object>(async () => {
    requireCrypto();
    const problem = checkPassword(password);
    if (problem) return problem;

    const account = findAccount(readAccounts(), identifier);
    if (!account) return resetFailure();

    const resets = readResets();
    const reset = resets.find((item) => item.accountId === account.id);
    const others = resets.filter((item) => item.accountId !== account.id);
    if (!reset) return resetFailure();
    if (reset.expiresAt <= Date.now() || reset.attemptsLeft <= 0) {
      writeList(RESETS_KEY, others);
      return resetFailure();
    }

    // Count the attempt before the slow check, so parallel tries can't avoid the limit.
    writeList(RESETS_KEY, [...others, { ...reset, attemptsLeft: reset.attemptsLeft - 1 }]);
    if (!(await matchesSecret(code.trim().toUpperCase(), reset.code))) return resetFailure();
    const newPassword = await hashSecret(password);

    // The code may have been used or replaced while the new password was hashed.
    const latest = readResets();
    const stillValid = latest.some(
      (item) => item.accountId === account.id && item.code.hash === reset.code.hash,
    );
    if (!stillValid) return resetFailure();

    // Use up the code first, so it can't be reused if saving the password fails.
    writeList(
      RESETS_KEY,
      latest.filter((item) => item.accountId !== account.id),
    );
    writeList(
      ACCOUNTS_KEY,
      readAccounts().map((item) =>
        item.id === account.id ? { ...item, password: newPassword } : item,
      ),
    );
    return { ok: true };
  });
}
