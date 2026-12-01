import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@flora/api';
import { checkNewPassword } from '../src/checkNewPassword';

describe('checkNewPassword', () => {
  it.each([
    ['an empty password', '', 'Enter a password.'],
    ['a short password', 'x'.repeat(PASSWORD_MIN_LENGTH - 1), 'Use at least 8 characters.'],
    ['a long password', 'x'.repeat(PASSWORD_MAX_LENGTH + 1), 'Use 128 characters or fewer.'],
  ])('rejects %s', (_name, password, message) => {
    expect(checkNewPassword(password, password)).toEqual({ password: message });
  });

  it.each([PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH])('allows %i characters', (length) => {
    const password = 'x'.repeat(length);
    expect(checkNewPassword(password, password)).toEqual({});
  });

  it('does not trim spaces when it compares passwords', () => {
    expect(checkNewPassword(' my password ', ' my password ')).toEqual({});
    expect(checkNewPassword(' my password ', 'my password')).toEqual({
      confirmPassword: "The passwords don't match.",
    });
  });
});
