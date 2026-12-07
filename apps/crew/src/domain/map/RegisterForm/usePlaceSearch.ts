import { useEffect, useState } from 'react';

import type { PlaceSearchOption } from './searchPlaces';
import { searchPlaces } from './searchPlaces';

type SearchState = {
  query: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  options: PlaceSearchOption[];
};

export function usePlaceSearch(query: string, enabled: boolean) {
  const [state, setState] = useState<SearchState>({ query: '', status: 'idle', options: [] });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!enabled || !query.trim()) {
      setState({ query: '', status: 'idle', options: [] });
      return;
    }
    let current = true;
    setState({ query, status: 'loading', options: [] });
    const timeout = window.setTimeout(() => {
      void searchPlaces(query.trim()).then(
        (options) => {
          if (current) setState({ query, status: 'success', options });
        },
        () => {
          if (current) setState({ query, status: 'error', options: [] });
        },
      );
    }, 300);
    return () => {
      current = false;
      window.clearTimeout(timeout);
    };
  }, [query, enabled, retryCount]);

  const current =
    state.query === query && enabled
      ? state
      : { status: enabled && query.trim() ? ('loading' as const) : ('idle' as const), options: [] };
  return {
    ...current,
    retry: () => {
      setState({ query, status: 'loading', options: [] });
      setRetryCount((count) => count + 1);
    },
  };
}
