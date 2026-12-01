import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@flora/api';
import type { FieldErrors } from './useAuthForm';

/** Checks the `password` and `confirmPassword` fields. Spaces are allowed. */
export function checkNewPassword(password: string, confirmation: string): FieldErrors {
  if (!password) return { password: 'Enter a password.' };
  if (password.length < PASSWORD_MIN_LENGTH) {
    return { password: `Use at least ${PASSWORD_MIN_LENGTH} characters.` };
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return { password: `Use ${PASSWORD_MAX_LENGTH} characters or fewer.` };
  }
  if (password !== confirmation) return { confirmPassword: "The passwords don't match." };
  return {};
}
