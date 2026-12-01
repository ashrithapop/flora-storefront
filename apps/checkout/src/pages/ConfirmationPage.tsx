import { paths } from '@flora/contracts';
import { useOrdersStore } from '@flora/store';
import { EmptyState, OrderDetails, buttonClass, usePageTitle } from '@flora/ui';
import { Link, useParams } from 'react-router';

export function ConfirmationPage() {
  const { id } = useParams();
  const order = useOrdersStore((state) => state.orders.find((item) => item.id === id));
  usePageTitle(order ? 'Order placed' : 'Order not found');

  if (!order) {
    return (
      <EmptyState
        headingLevel={1}
        title="We can't find that order"
        action={
          <Link to={paths.orders()} className={buttonClass()}>
            Go to My Orders
          </Link>
        }
      />
    );
  }

  return (
    <div className="chk:space-y-6">
      <header>
        <h1 className="chk:font-display chk:text-4xl chk:text-leaf-900">Your order is placed</h1>
        <p className="chk:mt-2 chk:wrap-anywhere chk:text-muted">
          Order {order.id}. This is a demo, so no payment was taken.
        </p>
      </header>
      <OrderDetails order={order} />
      <div className="chk:flex chk:flex-wrap chk:gap-3">
        <Link to={paths.orders()} className={buttonClass()}>
          Go to My Orders
        </Link>
        <Link to={paths.categories()} className={buttonClass('secondary')}>
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
