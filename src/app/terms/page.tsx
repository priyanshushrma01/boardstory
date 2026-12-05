import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalShell } from '@/components/legal/LegalShell';
import { BUSINESS, SUPPORT, mailHref, waHref } from '@/config/site';
import { PRICE } from '@/lib/format';

export const metadata: Metadata = { title: 'Terms & conditions · Boardstory' };

/**
 * DRAFT for legal review. Built only from the business policies Boardstory supplied
 * (HANDOFF §10) and what the site actually does. Bracketed values come from BUSINESS in
 * src/config/site.ts and must be filled in before launch.
 */
export default function TermsPage() {
  return (
    <LegalShell>
      <main className="legal">
        <p className="eyebrow">Policies</p>
        <h1>Terms &amp; conditions</h1>
        <p className="legal-meta">Last updated: {BUSINESS.legalLastUpdated}</p>

        <h2>Who we are</h2>
        <p>
          This website is run by {BUSINESS.legalName} (“{BUSINESS.brand}”, “we”), {BUSINESS.registeredAddress}.{BUSINESS.gstin ? ` GSTIN: ${BUSINESS.gstin}.` : ''}
        </p>

        <h2>The product</h2>
        <p>
          The Heritage Board is a reversible natural-acacia chopping board, 35 × 25 × 2.2 cm. We engrave the flat reverse by laser; the
          chopping side is never engraved. Because every board’s grain is different, the depth and tone of the engraving follow the
          wood. Engravings on this website are digital previews of layout and lettering, and product photographs are concept images.
        </p>

        <h2>Your engraving</h2>
        <p>
          We engrave exactly the words you type and confirm at checkout, in the lettering you choose. Please check spelling carefully
          — we can’t change wood once it’s engraved. We may decline text that is unlawful, abusive or infringes someone else’s rights;
          if we do, we’ll contact you before cancelling.
        </p>

        <h2>Ordering and payment</h2>
        <p>
          Cash on Delivery is the only payment method. Nothing is charged online. The price is {PRICE} with engraving, a gift box
          and shipping included; there are no COD charges, and {PRICE} is the final amount you pay on delivery. Placing an order
          doesn’t require an account.
        </p>
        <p>
          We may contact you on the mobile number you give us about your order. We may cancel an order we can’t fulfil — for
          example if we can’t deliver to your PIN code — and will tell you if we do. As payment is collected only on delivery, a
          cancelled order costs you nothing.
        </p>

        <h2>Delivery, returns and cancellation</h2>
        <p>
          See our <Link href="/shipping-policy">Shipping policy</Link> and <Link href="/returns-cancellation">Returns &amp; cancellation</Link>{' '}
          policy. In short: you can cancel any time before engraving begins; if your board arrives damaged, defective, incorrectly
          engraved or materially different from the design you approved, we’ll replace it free or refund you in full. These terms
          don’t limit your statutory rights as a consumer.
        </p>

        <h2>Grievances</h2>
        <p>
          Grievance officer: {BUSINESS.grievanceOfficer.name}. Email{' '}
          <a href={`mailto:${BUSINESS.grievanceOfficer.email}`}>{BUSINESS.grievanceOfficer.email}</a> or WhatsApp{' '}
          <a href={waHref} target="_blank" rel="noopener">
            {BUSINESS.grievanceOfficer.phoneLabel}
          </a>
          .
        </p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of India. Courts at {BUSINESS.jurisdictionCity} have jurisdiction.</p>

        <h2>Contact</h2>
        <p>
          WhatsApp{' '}
          <a href={waHref} target="_blank" rel="noopener">
            {SUPPORT.whatsappLabel}
          </a>{' '}
          or email <a href={mailHref}>{SUPPORT.email}</a>.
        </p>
      </main>
    </LegalShell>
  );
}
