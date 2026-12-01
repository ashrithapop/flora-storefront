import { getProducts } from '@flora/api';
import { startSession, useCartStore, useOrdersStore } from '@flora/store';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { currentUrl, makeProduct, renderAt, testUser } from '../../../../jest/utils';
import { CheckoutPage } from '../../src/pages/CheckoutPage';

jest.mock('@flora/api', () => ({ getProducts: jest.fn() }));
const getProductsMock = jest.mocked(getProducts);

const url = '/checkout';
const route = '/checkout';
const buttonName = 'Place demo order';

function fillForm() {
  const values = {
    "Recipient's name": 'Test Recipient',
    'Street address': '1 Test Street',
    City: 'Testville',
    Postcode: '12345',
    'Delivery date': '2999-01-01',
    'Gift message (optional)': 'Enjoy!',
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

beforeEach(() => {
  getProductsMock.mockResolvedValue([makeProduct()]);
});

describe('CheckoutPage', () => {
  it('shows nothing to guests, because RequireLogin redirects them', async () => {
    useCartStore.getState().addItem('test-rose');
    renderAt(<CheckoutPage />, url, { route });
    await waitFor(() => expect(getProductsMock).toHaveBeenCalled());
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('shows the empty cart', async () => {
    startSession(testUser);
    renderAt(<CheckoutPage />, url, { route });
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  describe('with items in the cart', () => {
    beforeEach(() => {
      startSession(testUser);
      useCartStore.getState().addItem('test-rose', 2);
    });

    it('shows the order summary and explains that no payment is taken', async () => {
      renderAt(<CheckoutPage />, url, { route });
      expect(screen.getByText('Loading checkout…')).toBeInTheDocument();
      expect(await screen.findByText('Test Rose × 2')).toBeInTheDocument();
      expect(screen.getAllByText('$25.00')).toHaveLength(2);
      expect(screen.getByText(/No payment is taken/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Edit cart' })).toHaveAttribute(
        'href',
        '/checkout/cart',
      );
    });

    it('links errors to their fields and focuses the first one', async () => {
      const { user } = renderAt(<CheckoutPage />, url, { route });
      await user.click(await screen.findByRole('button', { name: buttonName }));
      expect(screen.getByLabelText("Recipient's name")).toHaveFocus();
      expect(screen.getByLabelText("Recipient's name")).toHaveAccessibleDescription(
        "Enter the recipient's name.",
      );
      expect(screen.getByText('Choose a delivery date.')).toBeInTheDocument();
      expect(useOrdersStore.getState().orders).toEqual([]);
    });

    it('places one order after a double submission, then shows the confirmation', async () => {
      renderAt(<CheckoutPage />, url, { route });
      const button = await screen.findByRole('button', { name: buttonName });
      fillForm();
      const form = button.closest('form');
      if (!form) throw new Error('The form is missing.');
      fireEvent.submit(form);
      fireEvent.submit(form);
      expect(screen.getByRole('button', { name: 'Placing order…' })).toBeDisabled();

      await waitFor(() => expect(currentUrl()).toMatch(/^\/checkout\/confirmation\/PS-/));
      const { orders } = useOrdersStore.getState();
      expect(orders).toHaveLength(1);
      expect(currentUrl()).toBe(`/checkout/confirmation/${orders[0]?.id}`);
      expect(orders[0]).toMatchObject({
        totalCents: 2500,
        delivery: { recipient: 'Test Recipient', giftMessage: 'Enjoy!' },
      });
      expect(useCartStore.getState().items).toEqual([]);
    });

    it('stops if prices change, shows the new total and keeps the form values', async () => {
      const { user } = renderAt(<CheckoutPage />, url, { route });
      await screen.findByText('Test Rose × 2');
      fillForm();
      getProductsMock.mockResolvedValue([makeProduct({ priceCents: 2000 })]);
      await user.click(screen.getByRole('button', { name: buttonName }));

      expect(await screen.findByRole('alert')).toHaveTextContent('Some prices have changed.');
      await waitFor(() => expect(screen.getAllByText('$40.00')).toHaveLength(2));
      expect(screen.getByLabelText("Recipient's name")).toHaveValue('Test Recipient');
      expect(screen.getByRole('button', { name: buttonName })).toBeEnabled();
      expect(useOrdersStore.getState().orders).toEqual([]);
    });

    it('can try again if products fail to load', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      getProductsMock.mockRejectedValueOnce(new Error('Failed'));
      const { user } = renderAt(<CheckoutPage />, url, { route });
      await user.click(await screen.findByRole('button', { name: 'Try again' }));
      expect(await screen.findByText('Test Rose × 2')).toBeInTheDocument();
    });
  });
});
