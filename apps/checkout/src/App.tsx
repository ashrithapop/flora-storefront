import '@flora/ui/styles.css';
import './styles.css';

import { paths } from '@flora/contracts';
import { EmptyState, RequireLogin, buttonClass, usePageTitle } from '@flora/ui';
import { Link, Route, Routes } from 'react-router';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';

function NotFound() {
  usePageTitle('Page not found');
  return (
    <EmptyState
      headingLevel={1}
      title="We can't find that page"
      action={
        <Link to={paths.cart()} className={buttonClass()}>
          Go to your cart
        </Link>
      }
    />
  );
}

/**
 * Mounted at /checkout/* by the shell, which also provides the router.
 * Guests can use the cart, but must log in to check out.
 */
export default function App() {
  return (
    <Routes>
      <Route
        index
        element={
          <RequireLogin>
            <CheckoutPage />
          </RequireLogin>
        }
      />
      <Route path="cart" element={<CartPage />} />
      <Route
        path="confirmation/:id"
        element={
          <RequireLogin>
            <ConfirmationPage />
          </RequireLogin>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
