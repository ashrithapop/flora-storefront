import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

// Must match Tailwind's `lg` breakpoint, where the fixed sidebar appears.
const DESKTOP_QUERY = '(min-width: 64rem)';

/**
 * Controls the mobile menu. It uses a native modal <dialog>, so the browser
 * handles Escape, keeps focus inside and restores focus when it closes.
 */
export function useMobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();

  const open = useCallback(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  // Also covers the browser's Back and Forward buttons.
  useEffect(() => {
    close();
  }, [pathname, close]);

  // A hidden modal would still block the page, so close it on wide screens.
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const handleChange = () => {
      if (desktop.matches) close();
    };
    desktop.addEventListener('change', handleChange);
    return () => desktop.removeEventListener('change', handleChange);
  }, [close]);

  return { dialogRef, open, close };
}
