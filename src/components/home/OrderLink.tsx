'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { markPersonalizationCompleted } from './desk-actions';

/** Every "Order — pay on delivery" button. The engraving travels via sessionStorage, never the URL. */
export function OrderLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <Link href="/checkout" className={className} onClick={markPersonalizationCompleted}>
      {children}
    </Link>
  );
}
