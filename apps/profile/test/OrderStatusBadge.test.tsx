import type { OrderStatus } from '@flora/contracts';
import { render, screen } from '@testing-library/react';
import { OrderStatusBadge } from '../src/OrderStatusBadge';

describe('OrderStatusBadge', () => {
  it.each<[OrderStatus, string]>([
    ['processing', 'Processing'],
    ['out-for-delivery', 'Out for delivery'],
    ['delivered', 'Delivered'],
  ])('shows %s as "%s"', (status, label) => {
    render(<OrderStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
