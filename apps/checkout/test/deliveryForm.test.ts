import { toCalendarDate } from '@flora/contracts';
import { GIFT_MESSAGE_LIMIT, readDeliveryForm } from '../src/deliveryForm';

function makeForm(changes: Record<string, string> = {}): FormData {
  const form = new FormData();
  const values = {
    recipient: ' Test Recipient ',
    line1: '1 Test Street',
    city: 'Testville',
    postcode: '12345',
    deliveryDate: '2999-01-01',
    giftMessage: '',
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

describe('readDeliveryForm', () => {
  it('trims the values and leaves out an empty gift message', () => {
    expect(readDeliveryForm(makeForm({ giftMessage: '  ' }))).toEqual({
      valid: true,
      delivery: {
        recipient: 'Test Recipient',
        address: { line1: '1 Test Street', city: 'Testville', postcode: '12345' },
        deliveryDate: '2999-01-01',
      },
    });
  });

  it('keeps a gift message', () => {
    expect(readDeliveryForm(makeForm({ giftMessage: ' Enjoy! ' }))).toMatchObject({
      delivery: { giftMessage: 'Enjoy!' },
    });
  });

  it('lists all missing fields in the same order as the form', () => {
    const result = readDeliveryForm(new FormData());
    expect(result.valid ? [] : Object.keys(result.errors)).toEqual([
      'recipient',
      'line1',
      'city',
      'postcode',
      'deliveryDate',
    ]);
  });

  it('allows today, but not yesterday', () => {
    const today = new Date();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    expect(readDeliveryForm(makeForm({ deliveryDate: toCalendarDate(today) })).valid).toBe(true);
    expect(readDeliveryForm(makeForm({ deliveryDate: toCalendarDate(yesterday) }))).toEqual({
      valid: false,
      errors: { deliveryDate: 'Choose today or a later date.' },
    });
  });

  it('limits the length of the gift message', () => {
    const longest = 'x'.repeat(GIFT_MESSAGE_LIMIT);
    expect(readDeliveryForm(makeForm({ giftMessage: longest })).valid).toBe(true);
    expect(readDeliveryForm(makeForm({ giftMessage: `${longest}x` }))).toEqual({
      valid: false,
      errors: { giftMessage: 'Use 200 characters or fewer.' },
    });
  });
});
