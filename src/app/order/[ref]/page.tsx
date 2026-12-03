import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CheckoutHeader } from '@/components/checkout/CheckoutHeader';
import { Confirmation } from '@/components/checkout/Confirmation';

export const metadata: Metadata = {
  title: 'Order placed · Boardstory',
  robots: { index: false },
};

/**
 * The confirmation reads the just-submitted order from this tab's sessionStorage — never from
 * query params, and never by looking up a guessable ref on the server (which would expose addresses).
 * Opened elsewhere, it shows the ref and next steps without personal details.
 */
export default function OrderPage({ params }: PageProps<'/order/[ref]'>) {
  return (
    <div className="ck-page">
      <CheckoutHeader />
      <Suspense fallback={<main className="ck-main ck-done" aria-busy="true" />}>
        <Confirmation params={params} />
      </Suspense>
    </div>
  );
}
