import '@flora/ui/styles.css';
import './styles.css';

import { paths } from '@flora/contracts';
import { useSessionStore } from '@flora/store';
import { EmptyState, buttonClass, usePageTitle } from '@flora/ui';
import { Link, Navigate, Outlet, Route, Routes } from 'react-router';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LoginPage } from './pages/LoginPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SignUpPage } from './pages/SignUpPage';
import { useNext } from './useNext';

/**
 * Sends logged-in customers to their destination. This is also what moves
 * them on after login and sign-up, so those forms must not navigate as well.
 */
function GuestOnly() {
  const isLoggedIn = useSessionStore((state) => state.user !== null);
  const { destination } = useNext();
  return isLoggedIn ? <Navigate replace to={destination} /> : <Outlet />;
}

function LoginRedirect() {
  const { next } = useNext();
  return <Navigate replace to={paths.login(next)} />;
}

function NotFound() {
  usePageTitle('Page not found');
  return (
    <EmptyState
      headingLevel={1}
      title="We can't find that page"
      action={
        <Link to={paths.home()} className={buttonClass()}>
          Go to Home
        </Link>
      }
    />
  );
}

/** Mounted at /auth/* by the shell, which also provides the router. */
export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route index element={<LoginRedirect />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignUpPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
