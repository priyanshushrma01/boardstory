import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { PolicyBody } from '@/components/policy/PolicyContent';

export const metadata: Metadata = {
  title: 'Shipping & returns · Boardstory',
  description: 'Made for you. Backed by us. Free shipping, no COD charges, and a free replacement or full refund if anything isn’t right.',
};

export default function ShippingReturnsPage() {
  return (
    <LegalShell>
      <main className="pol-page">
        <div className="pol-page-inner">
          <PolicyBody titleId="sr-h" asPage />
        </div>
      </main>
    </LegalShell>
  );
}
