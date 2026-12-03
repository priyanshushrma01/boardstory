'use client';

import Link from 'next/link';
import { use } from 'react';
import { BoardPreview } from '@/components/BoardPreview';
import { PolicyLink } from '@/components/policy/PolicyProvider';
import { DESIGN_CONFIRMATION, DISPATCH_FROM, POLICY, SUPPORT, mailHref, waHref } from '@/config/site';
import { FONT_LABEL } from '@/lib/engraving';
import { deskStore } from '@/lib/engraving-store';
import { PRICE } from '@/lib/format';
import { readLastOrder } from '@/lib/last-order';
import { useHydrated } from '@/lib/use-hydrated';

const REF_RE = /^BS-\d{5}$/;

export function Confirmation({ params }: { params: Promise<{ ref: string }> }) {
  const { ref: rawRef } = use(params);
  const ref = decodeURIComponent(rawRef);
  const hydrated = useHydrated();
  const order = hydrated && REF_RE.test(ref) ? readLastOrder(ref) : null;


  if (!hydrated) return <main className="ck-main ck-done" aria-busy="true" />;

  const first = order ? order.name.split(/\s+/)[0] : '';
  const steps = [
    { t: 'We engrave your words', d: 'By laser, on the smooth reverse — exactly the text in your preview.' },
    { t: 'We wrap and box it', d: 'Tissue, twine, a care card and a thank-you card, in our signature box.' },
    {
      t: 'It leaves our workshop',
      d: `Dispatched within ${POLICY.dispatch} of ${DISPATCH_FROM}, and usually with you in ${POLICY.delivery}.`,
    },
    { t: 'You pay at the door', d: `Hand over ${PRICE} in cash when it arrives. No COD charges — that’s it.` },
  ];
  const a = order?.address;
  const addressBlock = order
    ? [
        order.name,
        [a!.house, a!.area].filter(Boolean).join(', '),
        a!.landmark,
        [a!.city, a!.state].filter(Boolean).join(', ') + (a!.pincode ? ' ' + a!.pincode : ''),
        order.mobile ? '+91 ' + order.mobile : '',
      ]
        .filter((t) => t && t.trim())
        .join('\n')
    : '';

  return (
    <main className="ck-main ck-done">
      <div className="ck-done-cols">
        <div className="ck-done-text">
          <p className="ck-done-eyebrow">Order placed · {ref}</p>
          <h1 className="ck-done-h1">
            {first ? `Thank you, ${first}. ` : 'Thank you. '}
            <em>Your story is in.</em>
          </h1>
          <p className="ck-done-lead">
            We’ll engrave your words exactly as you approved them, box the board, and send it to you. Keep {PRICE} ready in cash for when
            it arrives.
            {DESIGN_CONFIRMATION === 'whatsapp' && ' We’ll message you on WhatsApp to confirm your design before we engrave it.'}
          </p>

          <ol className="ck-steps">
            {steps.map((s, i) => (
              <li key={i}>
                <span className="ck-step-n">{i + 1}</span>
                <span className="ck-step-body">
                  <span className="ck-step-t">{s.t}</span>
                  <span className="ck-step-d">{s.d}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="ck-done-blocks">
            {order && (
              <div className="ck-done-block">
                <p className="ck-aside-k">Delivering to</p>
                <p className="pre">{addressBlock}</p>
              </div>
            )}
            <div className="ck-done-block ck-done-pay">
              <p className="ck-aside-k">Payment</p>
              <p>
                Cash on Delivery
                <br />
                {PRICE} on arrival
              </p>
            </div>
          </div>

          <div className="ck-change">
            <p className="ck-change-title">Need to change something?</p>
            <p className="ck-change-body">
              You can cancel any time before engraving begins. WhatsApp us on{' '}
              <a href={waHref} target="_blank" rel="noopener">
                {SUPPORT.whatsappLabel}
              </a>{' '}
              or email <a href={mailHref}>{SUPPORT.email}</a> with your order number.
            </p>
            <PolicyLink className="link-btn link-clay ck-small-link">Shipping &amp; returns →</PolicyLink>
          </div>

          <Link href="/" className="ck-another" onClick={() => deskStore.reset()}>
            Make another for someone else →
          </Link>
        </div>

        {order && (
          <figure className="ck-done-fig">
            <BoardPreview side="engrave" {...order.engraving} ratio={1.5} mobileRatio={1.45} sizes="(max-width: 759px) 120vw, 60vw" />
            <figcaption className="ck-done-cap">
              {order.engraving.mode === 'none'
                ? 'Your board, as you ordered it — no engraving, same gift box.'
                : `Your engraving, as you approved it · ${FONT_LABEL[order.engraving.font]} lettering. Digital preview; the board you receive is engraved by laser.`}
            </figcaption>
          </figure>
        )}
      </div>
    </main>
  );
}
