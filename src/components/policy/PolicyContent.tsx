import { DELIVERY_FROM, DISPATCH_FROM, POLICY, SUPPORT, mailHref, waHref } from '@/config/site';
import { PRICE } from '@/lib/format';

/** Shipping & returns copy (HANDOFF §10). Shared by the overlay, /shipping-returns and the policy pages. */

export const PROMISE_ITEMS = ['Damaged', 'Defective', 'Incorrectly engraved', 'Materially different from the design you approved'];

export const SHIPPING_ROWS: [string, string][] = [
  ['Dispatch', `Within ${POLICY.dispatch} of ${DISPATCH_FROM}.`],
  ['Delivery', `Usually within ${POLICY.delivery} of ${DELIVERY_FROM}, depending on your location.`],
  ['Shipping', 'Free to all serviceable PIN codes.'],
  ['Cash on Delivery', `No additional COD charges. ${PRICE} is the final amount you pay.`],
];

export const MIND_ROWS: [string, string][] = [
  ['Cancellations', 'You can cancel your order any time before engraving begins — just message or email us.'],
  [
    'After engraving',
    'Every board is made especially for you, so we can’t accept returns for a change of mind. Anything that isn’t right is covered by our promise above.',
  ],
];

export function PromiseCard({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <section aria-labelledby="bp-promise" className="pol-card">
      <H id="bp-promise" className="pol-h3">Our promise on every board</H>
      <p className="pol-p" style={{ marginBottom: 12 }}>We’ll send a free replacement or give you a full refund if your board arrives:</p>
      <ul className="pol-list">
        {PROMISE_ITEMS.map((t) => (
          <li key={t}>
            <span aria-hidden="true" className="dash" />
            {t}
          </li>
        ))}
      </ul>
      <p className="pol-p pol-muted">
        <strong>How to tell us.</strong> Message or email us within {POLICY.reportWithinDays} days of delivery with a few photographs of the
        issue, so we can put it right quickly. This doesn’t limit your statutory rights as a consumer.
      </p>
    </section>
  );
}

export function PolicyRows({ title, rows, headingLevel = 3 }: { title: string; rows: [string, string][]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <section className="pol-sec">
      <H className="pol-h3">{title}</H>
      <dl className="pol-dl">
        {rows.map(([k, v]) => (
          <div key={k} className="pol-row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function TalkToUs({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <section aria-labelledby="bp-contact" className="pol-talk">
      <H id="bp-contact" className="pol-h3">Talk to us</H>
      <p>For a damaged or wrongly engraved board, a cancellation, or anything else about your order.</p>
      <div className="pol-talk-links">
        <a className="pill pill-cream" href={waHref} target="_blank" rel="noopener">
          WhatsApp {SUPPORT.whatsappLabel}
        </a>
        <a className="pill pill-outline-light" href={mailHref}>
          {SUPPORT.email}
        </a>
      </div>
    </section>
  );
}

/** The full Shipping & returns layout (left summary + right sections). */
export function PolicyBody({ titleId, asPage }: { titleId: string; asPage?: boolean }) {
  const Title = asPage ? 'h1' : 'h2';
  return (
    <div className="pol-body">
      <div className="pol-left">
        <p className="eyebrow">Shipping &amp; returns</p>
        <Title id={titleId} className="pol-title">
          Made for you. <em className="nowrap">Backed by us.</em>
        </Title>
        <p className="pol-lead">If your board arrives damaged or we get your personalization wrong, we’ll make it right — at no extra cost.</p>
        <div className="pol-facts">
          <div><span>Shipping</span><span>Free</span></div>
          <div><span>COD charges</span><span>None</span></div>
          <div><span>You pay</span><span>{PRICE}, on delivery</span></div>
        </div>
      </div>
      <div className="pol-right">
        <PromiseCard />
        <PolicyRows title="Shipping & delivery" rows={SHIPPING_ROWS} />
        <PolicyRows title="Changing your mind" rows={MIND_ROWS} />
        <TalkToUs />
      </div>
    </div>
  );
}
