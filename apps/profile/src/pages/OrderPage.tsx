import { formatTimestamp, paths } from '@flora/contracts';
import { useOrdersStore } from '@flora/store';
import { EmptyState, OrderDetails, buttonClass, usePageTitle } from '@flora/ui';
import { Link, useParams } from 'react-router';
import { OrderStatusBadge } from '../OrderStatusBadge';

export function OrderPage() {
  const { id } = useParams();
  const order = useOrdersStore((state) => state.orders.find((item) => item.id === id));
  usePageTitle(order ? `Order ${order.id}` : 'Order not found');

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
    <div className="prof:space-y-6">
      <header>
        <div className="prof:flex prof:flex-wrap prof:items-center prof:gap-3">
          <h1 className="prof:font-display prof:text-3xl prof:wrap-anywhere prof:text-leaf-900">
            Order {order.id}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="prof:mt-2 prof:text-muted">Placed on {formatTimestamp(order.placedAt)}</p>
      </header>
      <OrderDetails order={order} />
      <Link to={paths.orders()} className={buttonClass('secondary')}>
        Back to My Orders
      </Link>
    </div>
  );
}
