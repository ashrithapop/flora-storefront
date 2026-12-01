import { PASSWORD_MIN_LENGTH, USERNAME_PATTERN, signUp } from '@flora/api';
import { paths } from '@flora/contracts';
import { startSession } from '@flora/store';
import { Button, FormError, PasswordField, TextField, usePageTitle } from '@flora/ui';
import { AuthCard, TextLink } from '../AuthCard';
import { hasErrors, readRaw, readText, toFormFailure, useAuthForm } from '../useAuthForm';
import { useNext } from '../useNext';
import { checkNewPassword } from '../checkNewPassword';

export function SignUpPage() {
  usePageTitle('Sign up');
  const { next } = useNext();

  const { errors, formError, submitting, onSubmit } = useAuthForm(async (form) => {
    const name = readText(form, 'name');
    const username = readText(form, 'username');
    const email = readText(form, 'email');
    const password = readRaw(form, 'password');

    const problems = checkNewPassword(password, readRaw(form, 'confirmPassword'));
    if (!name) problems.name = 'Enter your name.';
    if (!username) problems.username = 'Choose a username.';
    else if (!USERNAME_PATTERN.test(username)) {
      problems.username = 'Use 3 to 30 letters, numbers, dots, dashes or underscores.';
    }
    if (!email) problems.email = 'Enter your email address.';
    if (hasErrors(problems)) return { errors: problems };

    const result = await signUp({ name, username, email, password });
    if (!result.ok) return toFormFailure(result);
    // GuestOnly opens the next page as soon as the session starts.
    startSession(result.user);
    return null;
  });

  return (
    <AuthCard title="Sign up" intro="Create an account to save favourites and place orders.">
      <p className="auth:rounded-xl auth:bg-blush-100 auth:p-4">
        This is a demo. Your account is saved only in this browser, so don't use a password you
        use anywhere else.
      </p>
      <form noValidate onSubmit={onSubmit} className="auth:space-y-5">
        <TextField name="name" label="Name" error={errors.name} autoComplete="name" required />
        <TextField
          name="username"
          label="Username"
          error={errors.username}
          hint="3 to 30 letters, numbers, dots, dashes or underscores."
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <TextField
          name="email"
          label="Email"
          error={errors.email}
          type="email"
          autoComplete="email"
          required
        />
        <PasswordField
          name="password"
          label="Password"
          error={errors.password}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          autoComplete="new-password"
          required
        />
        <PasswordField
          name="confirmPassword"
          label="Confirm password"
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
        <FormError message={formError} />
        <div className="auth:grid">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Sign up'}
          </Button>
        </div>
      </form>
      <p>
        Already have an account? <TextLink to={paths.login(next)}>Log in</TextLink>
      </p>
    </AuthCard>
  );
}
