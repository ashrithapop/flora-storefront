import { logIn } from '@flora/api';
import { paths } from '@flora/contracts';
import { startSession } from '@flora/store';
import { Button, FormError, PasswordField, TextField, usePageTitle } from '@flora/ui';
import { useLocation } from 'react-router';
import { AuthCard, TextLink } from '../AuthCard';
import { hasErrors, readRaw, readText, toFormFailure, useAuthForm } from '../useAuthForm';
import type { FieldErrors } from '../useAuthForm';
import { useNext } from '../useNext';

export function LoginPage() {
  usePageTitle('Log in');
  const { next } = useNext();
  const location = useLocation();
  const state = location.state as { passwordReset?: unknown } | null;

  const { errors, formError, submitting, onSubmit } = useAuthForm(async (form) => {
    const username = readText(form, 'username');
    const password = readRaw(form, 'password');

    const missing: FieldErrors = {};
    if (!username) missing.username = 'Enter your username.';
    if (!password) missing.password = 'Enter your password.';
    if (hasErrors(missing)) return { errors: missing };

    const result = await logIn(username, password);
    if (!result.ok) return toFormFailure(result);
    // GuestOnly opens the next page as soon as the session starts.
    startSession(result.user);
    return null;
  });

  return (
    <AuthCard title="Log in" intro="Welcome back. Log in to see your favourites and orders.">
      {state?.passwordReset === true && (
        <p role="status" className="auth:rounded-xl auth:bg-leaf-100 auth:p-4">
          Your password has been changed. Log in with your new password.
        </p>
      )}
      <form noValidate onSubmit={onSubmit} className="auth:space-y-5">
        <TextField
          name="username"
          label="Username"
          error={errors.username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <div className="auth:space-y-2">
          <PasswordField
            name="password"
            label="Password"
            error={errors.password}
            autoComplete="current-password"
            required
          />
          <TextLink to={paths.forgotPassword(next)}>Forgot password?</TextLink>
        </div>
        <FormError message={formError} />
        <div className="auth:grid">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </Button>
        </div>
      </form>
      <p>
        New here? <TextLink to={paths.signUp(next)}>Sign up</TextLink>
      </p>
    </AuthCard>
  );
}
