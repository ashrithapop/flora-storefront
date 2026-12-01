import '@flora/ui/styles.css';
import './styles.css';

import { paths } from '@flora/contracts';
import { EmptyState, buttonClass, usePageTitle } from '@flora/ui';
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

/** Mounted at /checkout/* by the shell, which also provides the router. */
export default function App() {
  return (
    <Routes>
      <Route index element={<CheckoutPage />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="confirmation/:id" element={<ConfirmationPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
