'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/** false during SSR + hydration, true after. Use to avoid flashing default data before sessionStorage is read. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
