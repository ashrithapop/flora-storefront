import { PASSWORD_MIN_LENGTH, resetPassword } from '@flora/api';
import { paths } from '@flora/contracts';
import { Button, FormError, PasswordField, TextField, usePageTitle } from '@flora/ui';
import { useLocation, useNavigate } from 'react-router';
import { AuthCard, TextLink } from '../AuthCard';
import { checkNewPassword } from '../checkNewPassword';
import { hasErrors, readRaw, readText, toFormFailure, useAuthForm } from '../useAuthForm';
import { useNext } from '../useNext';

export function ResetPasswordPage() {
  usePageTitle('Reset password');
  const { next } = useNext();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { identifier?: unknown } | null;

  const { errors, formError, submitting, onSubmit } = useAuthForm(async (form) => {
    const identifier = readText(form, 'identifier');
    const code = readText(form, 'code');
    const password = readRaw(form, 'password');

    const problems = checkNewPassword(password, readRaw(form, 'confirmPassword'));
    if (!identifier) problems.identifier = 'Enter your username or email.';
    if (!code) problems.code = 'Enter your reset code.';
    if (hasErrors(problems)) return { errors: problems };

    const result = await resetPassword({ identifier, code, password });
    if (!result.ok) return toFormFailure(result);
    await navigate(paths.login(next), { replace: true, state: { passwordReset: true } });
    return null;
  });

  return (
    <AuthCard title="Reset password" intro="Enter your reset code and choose a new password.">
      <form noValidate onSubmit={onSubmit} className="auth:space-y-5">
        <TextField
          name="identifier"
          label="Username or email"
          error={errors.identifier}
          defaultValue={typeof state?.identifier === 'string' ? state.identifier : ''}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <TextField
          name="code"
          label="Reset code"
          error={errors.code}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          required
        />
        <PasswordField
          name="password"
          label="New password"
          error={errors.password}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          autoComplete="new-password"
          required
        />
        <PasswordField
          name="confirmPassword"
          label="Confirm new password"
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
        <FormError message={formError} />
        <div className="auth:grid">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Resetting password…' : 'Reset password'}
          </Button>
        </div>
      </form>
      <p>
        Need a new code? <TextLink to={paths.forgotPassword(next)}>Request a code</TextLink>
      </p>
    </AuthCard>
  );
}
