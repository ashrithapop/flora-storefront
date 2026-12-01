import { getProducts } from '@flora/api';
import { formatMoney, paths, toCalendarDate } from '@flora/contracts';
import type { Product } from '@flora/contracts';
import { calculateCartTotal, placeOrder, useCartStore } from '@flora/store';
import {
  Button,
  ErrorState,
  Skeleton,
  buttonClass,
  useAsync,
  usePageTitle,
} from '@flora/ui';
import { useRef, useState } from 'react';
import type { ComponentProps, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { EmptyCart } from '../EmptyCart';
import { GIFT_MESSAGE_LIMIT, readDeliveryForm } from '../deliveryForm';
import type { FieldErrors, FieldName } from '../deliveryForm';

const inputClass =
  'chk:mt-1 chk:w-full chk:rounded-xl chk:border chk:border-muted/50 chk:bg-white chk:px-4 chk:py-2.5 chk:aria-invalid:border-blush-600';

interface FieldProps {
  name: FieldName;
  label: string;
  error?: string;
}

/** Props that connect a field to its error message. */
function fieldProps(name: FieldName, error?: string) {
  return {
    id: name,
    name,
    className: inputClass,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${name}-error` : undefined,
  };
}

function FieldError({ name, error }: { name: FieldName; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="chk:mt-1 chk:text-sm chk:text-blush-700">
      {error}
    </p>
  );
}

function TextField({
  name,
  label,
  error,
  ...inputProps
}: FieldProps & Omit<ComponentProps<'input'>, 'name'>) {
  return (
    <div>
      <label htmlFor={name} className="chk:font-semibold">
        {label}
      </label>
      <input {...inputProps} {...fieldProps(name, error)} />
      <FieldError name={name} error={error} />
    </div>
  );
}

interface OrderSummaryProps {
  products: Product[];
}

function OrderSummary({ products }: OrderSummaryProps) {
  const items = useCartStore((state) => state.items);
  const byId = new Map(products.map((product) => [product.id, product]));

  return (
    <section
      aria-labelledby="summary-title"
      className="chk:rounded-card chk:bg-leaf-100 chk:p-6"
    >
      <h2 id="summary-title" className="chk:font-display chk:text-2xl chk:text-leaf-900">
        Order summary
      </h2>
      <ul className="chk:mt-4 chk:space-y-2">
        {items.map(({ productId, quantity }) => {
          const product = byId.get(productId);
          return (
            <li key={productId} className="chk:flex chk:justify-between chk:gap-4">
              <span>
                {product?.name ?? 'Unavailable item'} × {quantity}
              </span>
              <span className="chk:tabular-nums">
                {product ? formatMoney(product.priceCents * quantity) : '–'}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="chk:mt-4 chk:flex chk:justify-between chk:gap-4 chk:border-t chk:border-leaf-700/30 chk:pt-4 chk:text-xl chk:font-semibold">
        <span>Total</span>
        <span className="chk:tabular-nums">
          {formatMoney(calculateCartTotal(items, products))}
        </span>
      </p>
      <Link to={paths.cart()} className={`${buttonClass('secondary')} chk:mt-4 chk:w-full`}>
        Edit cart
      </Link>
    </section>
  );
}

interface DeliveryFormProps {
  products: Product[];
  submitting: boolean;
  onSubmittingChange: (submitting: boolean) => void;
  onPricesChanged: () => void;
}

function DeliveryForm({
  products,
  submitting,
  onSubmittingChange,
  onPricesChanged,
}: DeliveryFormProps) {
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  // State updates are too late to stop a fast second click, so use a ref as well.
  const locked = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;

    const form = event.currentTarget;
    const result = readDeliveryForm(new FormData(form));
    setFormError('');
    if (!result.valid) {
      setErrors(result.errors);
      const firstName = Object.keys(result.errors)[0];
      const firstField = firstName ? form.elements.namedItem(firstName) : null;
      if (firstField instanceof HTMLElement) firstField.focus();
      return;
    }

    setErrors({});
    locked.current = true;
    onSubmittingChange(true);
    try {
      // Never charge a total that differs from the one on screen.
      const latest = await getProducts();
      const { items } = useCartStore.getState();
      if (calculateCartTotal(items, latest) !== calculateCartTotal(items, products)) {
        onPricesChanged();
        throw new Error('Some prices have changed. Check the new total, then try again.');
      }
      const order = placeOrder(result.delivery, latest);
      await navigate(paths.confirmation(order.id), { replace: true });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "We couldn't place your order. Try again.",
      );
      locked.current = false;
      onSubmittingChange(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
      className="chk:space-y-5 chk:rounded-card chk:bg-white chk:p-5 chk:shadow-card chk:sm:p-8"
    >
      <h2 className="chk:font-display chk:text-2xl chk:text-leaf-900">Delivery details</h2>
      <TextField
        name="recipient"
        label="Recipient's name"
        error={errors.recipient}
        autoComplete="name"
        required
      />
      <TextField
        name="line1"
        label="Street address"
        error={errors.line1}
        autoComplete="street-address"
        required
      />
      <div className="chk:grid chk:gap-5 chk:sm:grid-cols-2">
        <TextField
          name="city"
          label="City"
          error={errors.city}
          autoComplete="address-level2"
          required
        />
        <TextField
          name="postcode"
          label="Postcode"
          error={errors.postcode}
          autoComplete="postal-code"
          required
        />
      </div>
      <TextField
        name="deliveryDate"
        label="Delivery date"
        error={errors.deliveryDate}
        type="date"
        min={toCalendarDate(new Date())}
        required
      />
      <div>
        <label htmlFor="giftMessage" className="chk:font-semibold">
          Gift message (optional)
        </label>
        <textarea
          {...fieldProps('giftMessage', errors.giftMessage)}
          rows={3}
          maxLength={GIFT_MESSAGE_LIMIT}
        />
        <FieldError name="giftMessage" error={errors.giftMessage} />
      </div>

      <p className="chk:rounded-xl chk:bg-blush-100 chk:p-4">
        This is a demo shop. No payment is taken and no flowers will be delivered.
      </p>
      {formError && (
        <p role="alert" className="chk:font-semibold chk:text-blush-700">
          {formError}
        </p>
      )}
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Placing order…' : 'Place demo order'}
      </Button>
    </form>
  );
}

export function CheckoutPage() {
  usePageTitle('Checkout');
  const isEmpty = useCartStore((state) => state.items.length === 0);
  const { state, reload } = useAsync('checkout-products', () => getProducts());
  const [submitting, setSubmitting] = useState(false);
  // Keep the form mounted while new prices load so nothing the customer typed is lost.
  const [products, setProducts] = useState<Product[]>();

  if (state.status === 'success' && state.data !== products) setProducts(state.data);

  // Placing an order empties the cart just before the confirmation page opens.
  if (isEmpty && !submitting) return <EmptyCart />;
  if (!products) {
    return state.status === 'error' ? (
      <ErrorState onRetry={reload} />
    ) : (
      <Skeleton label="Loading checkout…" />
    );
  }

  return (
    <div className="chk:space-y-6">
      <h1 className="chk:font-display chk:text-4xl chk:text-leaf-900">Checkout</h1>
      <div className="chk:grid chk:items-start chk:gap-6 chk:xl:grid-cols-[1fr_22rem]">
        <DeliveryForm
          products={products}
          submitting={submitting}
          onSubmittingChange={setSubmitting}
          onPricesChanged={reload}
        />
        <OrderSummary products={products} />
      </div>
    </div>
  );
}
