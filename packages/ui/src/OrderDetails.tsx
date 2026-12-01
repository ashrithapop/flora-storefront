import { formatCalendarDate, formatMoney } from '@flora/contracts';
import type { Order } from '@flora/contracts';

const headingClass = 'ui:font-display ui:text-xl ui:text-leaf-900';

/** Shows the items, total and delivery details saved with an order. */
export function OrderDetails({ order }: { order: Order }) {
  const { recipient, address, deliveryDate, giftMessage } = order.delivery;

  return (
    <div className="ui:grid ui:gap-8 ui:rounded-card ui:bg-white ui:p-5 ui:shadow-card ui:sm:p-8 ui:md:grid-cols-2">
      <section>
        <h2 className={headingClass}>Items</h2>
        <ul className="ui:mt-3 ui:divide-y ui:divide-sand">
          {order.items.map((item) => (
            <li key={item.productId} className="ui:flex ui:justify-between ui:gap-4 ui:py-3">
              <span>
                {item.name} <span className="ui:text-muted">× {item.quantity}</span>
              </span>
              <span className="ui:tabular-nums">
                {formatMoney(item.unitPriceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <p className="ui:flex ui:justify-between ui:gap-4 ui:border-t ui:border-sand ui:pt-3 ui:font-semibold">
          <span>Total</span>
          <span className="ui:tabular-nums">{formatMoney(order.totalCents)}</span>
        </p>
      </section>
      <section>
        <h2 className={headingClass}>Delivery</h2>
        <p className="ui:mt-3 ui:wrap-anywhere">
          {recipient}
          <br />
          {address.line1}
          <br />
          {address.city}, {address.postcode}
        </p>
        <p className="ui:mt-3">
          <span className="ui:text-muted">Delivery date:</span> {formatCalendarDate(deliveryDate)}
        </p>
        {giftMessage && (
          <div className="ui:mt-3">
            <p className="ui:text-muted">Gift message:</p>
            <p className="ui:wrap-anywhere ui:whitespace-pre-line">{giftMessage}</p>
          </div>
        )}
      </section>
    </div>
  );
}
