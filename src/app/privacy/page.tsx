import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { BUSINESS, SUPPORT, mailHref, waHref } from '@/config/site';

export const metadata: Metadata = { title: 'Privacy policy · Boardstory' };

/**
 * DRAFT for legal review (India: DPDP Act 2023). Describes only what this site does today.
 * Bracketed values come from BUSINESS in src/config/site.ts.
 */
export default function PrivacyPage() {
  return (
    <LegalShell>
      <main className="legal">
        <p className="eyebrow">Policies</p>
        <h1>Privacy policy</h1>
        <p className="legal-meta">Last updated: {BUSINESS.legalLastUpdated}</p>

        <h2>Who is responsible</h2>
        <p>
          {BUSINESS.legalName} (“{BUSINESS.brand}”), {BUSINESS.registeredAddress}, decides how the personal data described here is used.
        </p>

        <h2>What we collect, and why</h2>
        <ul>
          <li>
            <strong>Your order:</strong> your name, mobile number and delivery address, and the words you ask us to engrave. We use
            them to make, deliver and support your order, and to contact you about it.
          </li>
          <li>
            <strong>Your board, while you design it:</strong> what you type in the Engraving Desk is kept in your own browser for that
            session so a refresh doesn’t lose it. It reaches us only when you place an order.
          </li>
          <li>
            <strong>Basic technical data:</strong> to stop abuse, we briefly count order attempts per connection. We don’t store this.
          </li>
        </ul>
        <p>We don’t take payments online, so we never see card or UPI details. You don’t need an account.</p>

        <h2>Who we share it with</h2>
        <p>
          Only the people who help us fulfil your order: our delivery partner receives your name, mobile number and address, and our
          hosting and database providers store order records for us. We don’t sell your data.
        </p>

        <h2>Analytics and cookies</h2>
        <p>
          We use analytics and advertising measurement cookies (Google Analytics and the Meta Pixel) to understand which ads
          bring people to the site. You can opt out from the cookie notice on your first visit, or by clearing this site’s
          data in your browser and choosing “Opt out”. These measurements never include your name, number, address or
          engraving.
        </p>

        <h2>How long we keep it</h2>
        <p>We keep order records for {BUSINESS.orderRetention}, or longer where the law requires it (for example for tax records).</p>

        <h2>Your rights</h2>
        <p>
          You can ask to see, correct or delete your personal data, or withdraw consent you’ve given, by contacting us below. If
          you’re not satisfied with our answer, you can complain to the Data Protection Board of India.
        </p>

        <h2>Contact and grievances</h2>
        <p>
          Grievance officer: {BUSINESS.grievanceOfficer.name}, <a href={`mailto:${BUSINESS.grievanceOfficer.email}`}>{BUSINESS.grievanceOfficer.email}</a>
          . You can also WhatsApp{' '}
          <a href={waHref} target="_blank" rel="noopener">
            {SUPPORT.whatsappLabel}
          </a>{' '}
          or email <a href={mailHref}>{SUPPORT.email}</a>.
        </p>
      </main>
    </LegalShell>
  );
}
