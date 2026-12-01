import { formatMoney, formatTimestamp, paths } from '@flora/contracts';
import type { Order } from '@flora/contracts';
import { useOrdersStore } from '@flora/store';
import { EmptyState, buttonClass, usePageTitle } from '@flora/ui';
import { Link } from 'react-router';
import { OrderStatusBadge } from '../OrderStatusBadge';

function OrderCard({ order }: { order: Order }) {
  return (
    <article className="prof:flex prof:flex-wrap prof:items-center prof:justify-between prof:gap-4 prof:rounded-card prof:bg-white prof:p-5 prof:shadow-card prof:sm:p-6">
      <div className="prof:min-w-0">
        <div className="prof:flex prof:flex-wrap prof:items-center prof:gap-3">
          <h2 className="prof:font-display prof:text-xl prof:text-leaf-900">
            {formatTimestamp(order.placedAt)}
          </h2>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="prof:mt-2">
          {order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}
        </p>
        <p className="prof:mt-1 prof:text-sm prof:wrap-anywhere prof:text-muted">
          Order {order.id}
        </p>
      </div>
      <div className="prof:flex prof:items-center prof:gap-4">
        <span className="prof:font-semibold prof:tabular-nums">
          {formatMoney(order.totalCents)}
        </span>
        <Link
          to={paths.order(order.id)}
          aria-label={`View order ${order.id}`}
          className={buttonClass('secondary')}
        >
          View order
        </Link>
      </div>
    </article>
  );
}

export function OrdersPage() {
  usePageTitle('My Orders');
  const orders = useOrdersStore((state) => state.orders);

  return (
    <div className="prof:space-y-6">
      <h1 className="prof:font-display prof:text-4xl prof:text-leaf-900">My Orders</h1>
      {orders.length > 0 ? (
        <ul className="prof:space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No orders yet"
          action={
            <Link to={paths.categories()} className={buttonClass()}>
              Shop all flowers
            </Link>
          }
        >
          Your orders will appear here.
        </EmptyState>
      )}
    </div>
  );
}
