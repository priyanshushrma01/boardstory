'use client';

import { useSyncExternalStore } from 'react';

export const MOBILE_QUERY = '(max-width: 759px)';

/** For tiny, non-layout differences only (e.g. placeholder text). Layout switches live in CSS. */
export function useMedia(query: string = MOBILE_QUERY): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
