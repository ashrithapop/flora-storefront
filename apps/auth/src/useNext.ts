import { paths, safeNext } from '@flora/contracts';
import { useSearchParams } from 'react-router';

/** Reads where to go after login. Unsafe destinations become Home. */
export function useNext() {
  const [params] = useSearchParams();
  const destination = safeNext(params.get('next'), window.location.origin);
  return {
    destination,
    /** Pass this to links between auth pages. Home is the default, so it's left out. */
    next: destination === paths.home() ? undefined : destination,
  };
}
