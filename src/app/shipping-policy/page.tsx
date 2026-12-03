import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalShell } from '@/components/legal/LegalShell';
import { SHIPPING_ROWS, TalkToUs } from '@/components/policy/PolicyContent';
import { BUSINESS } from '@/config/site';

export const metadata: Metadata = { title: 'Shipping policy · Boardstory' };

export default function ShippingPolicyPage() {
  return (
    <LegalShell>
      <main className="legal">
        <p className="eyebrow">Policies</p>
        <h1>Shipping policy</h1>
        <p className="legal-meta">Last updated: {BUSINESS.legalLastUpdated}</p>
        {SHIPPING_ROWS.map(([k, v]) => (
          <section key={k}>
            <h2>{k}</h2>
            <p>{v}</p>
          </section>
        ))}
        <p style={{ marginTop: 32 }}>
          See also <Link href="/returns-cancellation">Returns &amp; cancellation</Link> and the combined{' '}
          <Link href="/shipping-returns">Shipping &amp; returns</Link> summary.
        </p>
        <div style={{ marginTop: 40 }}>
          <TalkToUs headingLevel={2} />
        </div>
      </main>
    </LegalShell>
  );
}
