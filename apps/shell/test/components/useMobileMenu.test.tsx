import { act, screen } from '@testing-library/react';
import { Link } from 'react-router';
import { renderAt } from '../../../../jest/utils';
import { useMobileMenu } from '../../src/components/useMobileMenu';

function TestMenu() {
  const { dialogRef, open, close } = useMobileMenu();
  return (
    <>
      <button type="button" onClick={open}>
        Open
      </button>
      <dialog ref={dialogRef} data-testid="menu">
        <button type="button" onClick={close}>
          Close
        </button>
        <Link to="/categories">Categories</Link>
      </dialog>
    </>
  );
}

const menu = () => screen.getByTestId<HTMLDialogElement>('menu');

describe('useMobileMenu', () => {
  it('opens and closes the menu', async () => {
    const { user } = renderAt(<TestMenu />);
    expect(menu().open).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(menu().open).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(menu().open).toBe(false);
  });

  it('does not open a menu that is already open, because browsers throw an error', async () => {
    const showModal = jest.spyOn(HTMLDialogElement.prototype, 'showModal');
    const { user } = renderAt(<TestMenu />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(showModal).toHaveBeenCalledTimes(1);
  });

  it('closes when the page changes', async () => {
    const { user } = renderAt(<TestMenu />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('link', { name: 'Categories' }));
    expect(menu().open).toBe(false);
  });

  it('closes on wide screens and stops listening when removed', async () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    const stopListening = jest.spyOn(media, 'removeEventListener');
    jest.spyOn(window, 'matchMedia').mockReturnValue(media as unknown as MediaQueryList);
    const { user, unmount } = renderAt(<TestMenu />);
    await user.click(screen.getByRole('button', { name: 'Open' }));

    act(() => void media.dispatchEvent(new Event('change')));
    expect(menu().open).toBe(true);
    media.matches = true;
    act(() => void media.dispatchEvent(new Event('change')));
    expect(menu().open).toBe(false);

    unmount();
    expect(stopListening).toHaveBeenCalledWith('change', expect.any(Function));
  });
});
