import { toCalendarDate } from '@flora/contracts';
import type { DeliveryDetails } from '@flora/contracts';

export const GIFT_MESSAGE_LIMIT = 200;

export type FieldName =
  | 'recipient'
  | 'line1'
  | 'city'
  | 'postcode'
  | 'deliveryDate'
  | 'giftMessage';

export type FieldErrors = Partial<Record<FieldName, string>>;

export type FormResult =
  | { valid: true; delivery: DeliveryDetails }
  | { valid: false; errors: FieldErrors };

export function readDeliveryForm(form: FormData): FormResult {
  const read = (name: FieldName) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };

  const recipient = read('recipient');
  const line1 = read('line1');
  const city = read('city');
  const postcode = read('postcode');
  const deliveryDate = read('deliveryDate');
  const giftMessage = read('giftMessage');

  // Keep these in the same order as the form, because focus moves to the first error.
  const errors: FieldErrors = {};
  if (!recipient) errors.recipient = "Enter the recipient's name.";
  if (!line1) errors.line1 = 'Enter the street address.';
  if (!city) errors.city = 'Enter the city.';
  if (!postcode) errors.postcode = 'Enter the postcode.';
  if (!deliveryDate) errors.deliveryDate = 'Choose a delivery date.';
  // YYYY-MM-DD dates sort correctly as text.
  else if (deliveryDate < toCalendarDate(new Date())) {
    errors.deliveryDate = 'Choose today or a later date.';
  }
  if (giftMessage.length > GIFT_MESSAGE_LIMIT) {
    errors.giftMessage = `Use ${GIFT_MESSAGE_LIMIT} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return {
    valid: true,
    delivery: {
      recipient,
      address: { line1, city, postcode },
      deliveryDate,
      ...(giftMessage ? { giftMessage } : {}),
    },
  };
}
