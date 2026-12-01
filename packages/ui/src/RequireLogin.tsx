import { paths } from '@flora/contracts';
import { useSessionStore } from '@flora/store';
import { Fragment, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

/**
 * Sends guests to the login page, then back here after they log in. This only
 * controls what the page shows. A real server must check access to all data.
 */
export function RequireLogin({ children }: { children: ReactNode }) {
  const user = useSessionStore((state) => state.user);
  const { pathname, search } = useLocation();
  const [hadUser, setHadUser] = useState(user !== null);
  if (user && !hadUser) setHadUser(true);

  if (!user) {
    // After a logout, don't send the next customer to the last customer's page.
    return <Navigate replace to={paths.login(hadUser ? undefined : `${pathname}${search}`)} />;
  }

  // The key resets forms and other page state when the account changes.
  return <Fragment key={user.id}>{children}</Fragment>;
}
