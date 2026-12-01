import type { OrderStatus } from '@flora/contracts';

const statuses: Record<OrderStatus, { label: string; colour: string }> = {
  processing: { label: 'Processing', colour: 'prof:bg-blush-100 prof:text-blush-700' },
  'out-for-delivery': {
    label: 'Out for delivery',
    colour: 'prof:bg-sand prof:text-ink',
  },
  delivered: { label: 'Delivered', colour: 'prof:bg-leaf-100 prof:text-leaf-900' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, colour } = statuses[status];
  return (
    <span
      className={`prof:inline-block prof:rounded-full prof:px-3 prof:py-1 prof:text-sm prof:font-semibold ${colour}`}
    >
      {label}
    </span>
  );
}
