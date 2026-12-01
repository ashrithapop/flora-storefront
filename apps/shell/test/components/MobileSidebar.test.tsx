import { act, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { currentUrl, renderAt } from '../../../../jest/utils';
import { MobileSidebar } from '../../src/components/MobileSidebar';

const onClose = jest.fn();

function renderOpenMenu() {
  const dialogRef = createRef<HTMLDialogElement>();
  const view = renderAt(<MobileSidebar dialogRef={dialogRef} onClose={onClose} />);
  act(() => dialogRef.current?.showModal());
  return view;
}

describe('MobileSidebar', () => {
  it('closes with the Close button', async () => {
    const { user } = renderOpenMenu();
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when the backdrop is clicked, but not the menu content', () => {
    renderOpenMenu();
    fireEvent.click(screen.getByText('Menu'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes after a link is selected', async () => {
    const { user } = renderOpenMenu();
    await user.click(screen.getByRole('link', { name: 'Categories' }));
    expect(currentUrl()).toBe('/categories');
    expect(onClose).toHaveBeenCalled();
  });
});
