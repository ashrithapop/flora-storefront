import { paths } from '@flora/contracts';
import { EmptyState, buttonClass } from '@flora/ui';
import { Link } from 'react-router';

export function EmptyCart() {
  return (
    <EmptyState
      headingLevel={1}
      title="Your cart is empty"
      action={
        <Link to={paths.categories()} className={buttonClass()}>
          Shop all flowers
        </Link>
      }
    >
      Flowers you add will appear here.
    </EmptyState>
  );
}
