import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalShell } from '@/components/legal/LegalShell';
import { MIND_ROWS, PROMISE_ITEMS, TalkToUs } from '@/components/policy/PolicyContent';
import { BUSINESS, POLICY } from '@/config/site';

export const metadata: Metadata = { title: 'Returns & cancellation · Boardstory' };

export default function ReturnsPage() {
  return (
    <LegalShell>
      <main className="legal">
        <p className="eyebrow">Policies</p>
        <h1>Returns &amp; cancellation</h1>
        <p className="legal-meta">Last updated: {BUSINESS.legalLastUpdated}</p>

        <h2>Our promise on every board</h2>
        <p>We’ll send a free replacement or give you a full refund if your board arrives:</p>
        <ul>
          {PROMISE_ITEMS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p>
          <strong>How to tell us.</strong> Message or email us within {POLICY.reportWithinDays} days of delivery with a few photographs of the
          issue, so we can put it right quickly. This doesn’t limit your statutory rights as a consumer.
        </p>

        {MIND_ROWS.map(([k, v]) => (
          <section key={k}>
            <h2>{k}</h2>
            <p>{v}</p>
          </section>
        ))}

        <p style={{ marginTop: 32 }}>
          See also the <Link href="/shipping-policy">Shipping policy</Link> and the combined{' '}
          <Link href="/shipping-returns">Shipping &amp; returns</Link> summary.
        </p>
        <div style={{ marginTop: 40 }}>
          <TalkToUs headingLevel={2} />
        </div>
      </main>
    </LegalShell>
  );
}
