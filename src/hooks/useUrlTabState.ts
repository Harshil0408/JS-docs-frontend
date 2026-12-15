'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Persists a UI tab/view/id value in the URL query string (`?key=value`)
 * with full browser Reload + Back/Forward (`popstate`) support, while keeping
 * Next.js statically generated pages (SSG) 100% compatible without Suspense pitfalls.
 */
export function useUrlParamState<T extends string>(
  key: string,
  fallback: T,
  isValid?: (val: string) => val is T
): [T, (next: T, opts?: { replace?: boolean }) => void] {
  const [value, setValue] = useState<T>(fallback);

  const readFromUrl = useCallback((): T => {
    if (typeof window === 'undefined') return fallback;
    const raw = new URLSearchParams(window.location.search).get(key);
    if (!raw) return fallback;
    if (isValid) {
      return isValid(raw) ? raw : fallback;
    }
    return raw as T;
  }, [fallback, isValid, key]);

  // Hydrate from URL on mount and react to browser Back / Forward
  useEffect(() => {
    const sync = () => {
      setValue(readFromUrl());
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [readFromUrl]);

  const updateValue = useCallback(
    (next: T, opts?: { replace?: boolean }) => {
      setValue(next);
      if (typeof window === 'undefined') return;
      const url = new URL(window.location.href);
      if (next === fallback || next === '') {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, next);
      }
      const target = `${url.pathname}${url.search}${url.hash}`;
      if (opts?.replace) {
        window.history.replaceState(window.history.state, '', target);
      } else {
        window.history.pushState(window.history.state, '', target);
      }
    },
    [fallback, key]
  );

  return [value, updateValue];
}
