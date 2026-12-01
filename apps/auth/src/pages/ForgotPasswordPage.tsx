import { RESET_MINUTES, requestPasswordReset } from '@flora/api';
import { paths } from '@flora/contracts';
import { Button, FormError, TextField, buttonClass, usePageTitle } from '@flora/ui';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { AuthCard, TextLink } from '../AuthCard';
import { readText, toFormFailure, useAuthForm } from '../useAuthForm';
import { useNext } from '../useNext';

interface ResetRequest {
  identifier: string;
  code: string;
}

interface DemoCodeProps {
  request: ResetRequest;
  next?: string;
  onRestart: () => void;
}

function DemoCode({ request, next, onRestart }: DemoCodeProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form has just been replaced, so move focus to the result.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <>
      <section className="auth:rounded-xl auth:bg-leaf-100 auth:p-5">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="auth:font-display auth:text-xl auth:text-leaf-900 auth:outline-none"
        >
          Your demo code
        </h2>
        <p
          data-testid="reset-code"
          className="auth:mt-2 auth:font-mono auth:text-2xl auth:font-semibold auth:tracking-widest"
        >
          {request.code}
        </p>
        <p className="auth:mt-2">
          If that account exists, this code can reset its password for the next {RESET_MINUTES}{' '}
          minutes. Copy it before you continue.
        </p>
        <p className="auth:mt-2 auth:text-sm auth:text-muted">
          This demo can't send email. A real shop would email the code and never show it here.
        </p>
      </section>
      <div className="auth:grid auth:gap-2">
        {/* Pass only the username or email. The code must never go in a URL or history. */}
        <Link
          to={paths.resetPassword(next)}
          state={{ identifier: request.identifier }}
          className={buttonClass()}
        >
          Reset password
        </Link>
        <Button variant="quiet" onClick={onRestart}>
          Request another code
        </Button>
      </div>
    </>
  );
}

export function ForgotPasswordPage() {
  usePageTitle('Forgot password');
  const { next } = useNext();
  const [request, setRequest] = useState<ResetRequest | null>(null);

  const { errors, formError, submitting, onSubmit } = useAuthForm(async (form) => {
    const identifier = readText(form, 'identifier');
    if (!identifier) return { errors: { identifier: 'Enter your username or email.' } };

    const result = await requestPasswordReset(identifier);
    if (!result.ok) return toFormFailure(result);
    setRequest({ identifier, code: result.demoCode });
    return null;
  });

  return (
    <AuthCard
      title="Forgot password?"
      intro="Enter your username or email to get a password reset code."
    >
      {request ? (
        <DemoCode request={request} next={next} onRestart={() => setRequest(null)} />
      ) : (
        <form noValidate onSubmit={onSubmit} className="auth:space-y-5">
          <TextField
            name="identifier"
            label="Username or email"
            error={errors.identifier}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          <FormError message={formError} />
          <div className="auth:grid">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Getting code…' : 'Get reset code'}
            </Button>
          </div>
        </form>
      )}
      <p>
        <TextLink to={paths.login(next)}>Back to log in</TextLink>
      </p>
    </AuthCard>
  );
}
