import { useCallback, useEffect, useRef, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; data: T };

/**
 * Loads data again whenever `key` changes. The key must include every value
 * that `load` depends on. Results from an earlier key are never shown.
 */
export function useAsync<T>(
  key: string,
  load: () => Promise<T>,
): { state: AsyncState<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const requestId = `${attempt}:${key}`;
  const [result, setResult] = useState<{ requestId: string; state: AsyncState<T> }>();

  const latestLoad = useRef(load);
  useEffect(() => {
    latestLoad.current = load;
  });

  useEffect(() => {
    let active = true;
    latestLoad.current().then(
      (data) => {
        if (active) setResult({ requestId, state: { status: 'success', data } });
      },
      (error: unknown) => {
        console.error(error);
        if (active) setResult({ requestId, state: { status: 'error' } });
      },
    );
    return () => {
      active = false;
    };
  }, [requestId]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const state: AsyncState<T> =
    result?.requestId === requestId ? result.state : { status: 'loading' };
  return { state, reload };
}

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} | Petal & Stem`;
  }, [title]);
}
