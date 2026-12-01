import { useCallback, useEffect, useState } from 'react';
import { useDemoMode } from '../context/DemoModeContext';
import { BloggerApiError } from '../services/bloggerApi';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: BloggerApiError | Error | null;
  refetch: () => void;
}

export function useBloggerQuery<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown>
): AsyncState<T> {
  const { refreshTick, isDemoMode } = useDemoMode();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<BloggerApiError | Error | null>(null);
  const [manualTick, setManualTick] = useState(0);

  const refetch = useCallback(() => {
    setManualTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetcher()
      .then((result) => {
        if (!active) return;
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const normalized =
          err instanceof Error ? err : new Error('An unexpected error occurred.');
        setError(normalized);
        setData(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, refreshTick, isDemoMode, manualTick]);

  return { data, loading, error, refetch };
}
