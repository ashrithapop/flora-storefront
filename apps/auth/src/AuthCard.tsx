import type { ReactNode } from 'react';
import { Link } from 'react-router';

export interface AuthCardProps {
  title: string;
  intro: string;
  children: ReactNode;
}

export function AuthCard({ title, intro, children }: AuthCardProps) {
  return (
    <div className="auth:mx-auto auth:max-w-md auth:rounded-card auth:bg-white auth:p-6 auth:shadow-card auth:sm:p-8">
      <h1 className="auth:font-display auth:text-3xl auth:text-leaf-900">{title}</h1>
      <p className="auth:mt-2 auth:text-muted">{intro}</p>
      <div className="auth:mt-6 auth:space-y-5">{children}</div>
    </div>
  );
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="auth:inline-flex auth:min-h-6 auth:items-center auth:font-semibold auth:text-leaf-700 auth:underline"
    >
      {children}
    </Link>
  );
}
