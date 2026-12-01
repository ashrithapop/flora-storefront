import { basePaths, paths, safeNext } from '@flora/contracts';
import { useLocation } from 'react-router';

/**
 * Where the header and sidebar login links should return to: the current
 * page, or the saved destination if the customer is already on an auth page.
 */
export function useLoginNext(): string | undefined {
  const { pathname, search } = useLocation();
  const onAuthPage = pathname === basePaths.auth || pathname.startsWith(`${basePaths.auth}/`);
  const value = onAuthPage ? new URLSearchParams(search).get('next') : `${pathname}${search}`;
  const next = safeNext(value, window.location.origin);
  // Home is the default, so it doesn't need to be in the URL.
  return next === paths.home() ? undefined : next;
}
