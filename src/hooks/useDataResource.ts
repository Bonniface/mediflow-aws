import {useCallback, useEffect, useState} from 'react';

export interface DataResourceState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useDataResource<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[] = [],
  onTimestamp?: (iso: string) => void,
): DataResourceState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);

  const reload = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetcher(controller.signal)
      .then((result) => {
        if (!active) return;
        setData(result);
        setLoading(false);
        if (
          onTimestamp &&
          result &&
          typeof result === 'object' &&
          'generated_at' in result &&
          typeof (result as {generated_at?: unknown}).generated_at === 'string'
        ) {
          onTimestamp((result as {generated_at: string}).generated_at);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unexpected error while loading dataset.';
        setError(message);
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  return {data, loading, error, reload};
}
