'use client';

import { useEffect, useRef, useState } from 'react';
import { BoardPreview } from '@/components/BoardPreview';
import { R } from '@/components/R';
import { PolicyLink } from '@/components/policy/PolicyProvider';
import { DISPATCH_FROM, DELIVERY_FROM, POLICY, SUPPORT, mailHref, waHref } from '@/config/site';
import { track } from '@/lib/analytics';
import { FONT_LABEL, IDEAS } from '@/lib/engraving';
import { useDesk } from '@/lib/engraving-store';
import { PRICE } from '@/lib/format';
import { editDesk } from './desk-actions';
import { OrderLink } from './OrderLink';

export function Ideas() {
  return (
    <section id="ideas" aria-labelledby="ideas-h" className="ideas">
      <div className="wrap ideas-wrap">
        <div className="ideas-head">
          <h2 id="ideas-h" className="h2 ideas-h2">
            Not sure what to write? <em>Start from one of these.</em>
          </h2>
          <p className="ideas-side only-d">Tap an idea to load it into the Engraving Desk, then make every word your own.</p>
        </div>
        <div className="ideas-grid rail">
          {IDEAS.map((i) => (
            <a
              key={i.title.d}
              href="#studio"
              className="idea"
              style={{ '--col': i.col, '--row': i.row, '--ts': i.ts + 'px' } as React.CSSProperties}
              aria-label={`Use this idea: ${i.title.d}, ${i.sub.d}`}
              onClick={(e) => {
                e.preventDefault();
                editDesk({ ...i.engraving });
                document.getElementById('studio')?.scrollIntoView({
                  behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                });
              }}
            >
              <BoardPreview {...i.engraving} side="engrave" ratio={i.ratio} mobileRatio={1.25} sizes="(max-width: 759px) 400px, 60vw" />
              <span className="idea-cap">
                <span className="idea-title">
                  <span className="only-d">
                    {i.title.d} <span className="idea-sub">— {i.sub.d}</span>
                  </span>
                  <span className="only-m idea-title-m">
                    {i.title.m} <span className="idea-sub">{i.sub.m}</span>
                  </span>
                </span>
                <span className="idea-use">
                  <R d="Use this" m="Use" />
                </span>
              </span>
            </a>
          ))}
        </div>
        <p className="ideas-hint only-m">Swipe for more · tap one to load it into the Engraving Desk</p>
      </div>
    </section>
  );
}

const FAQ: { q: { d: string; m: string }; a: { d: string; m: string } }[] = [
  {
    q: { d: 'What can I engrave?', m: 'What can I engrave?' },
    a: {
      d: 'A name or short message (two lines), your names and a date, or a family recipe of up to seven lines. Hindi, English or a mix — choose Classic, Modern or Elegant lettering. You can also order the board with no engraving at all.',
      m: 'A name or short message (two lines), your names and a date, or a family recipe of up to seven lines. Hindi, English or a mix — in Classic, Modern or Elegant lettering. Or order it with no engraving.',
    },
  },
  {
    q: { d: 'Which side gets engraved?', m: 'Which side gets engraved?' },
    a: {
      d: 'Only the flat reverse. The chopping side, with its juice groove and grips, is never engraved, so your words stay clear of knives.',
      m: 'Only the flat reverse. The chopping side, with its juice groove and grips, is never engraved.',
    },
  },
  {
    q: { d: 'Will the engraving look exactly like the preview?', m: 'Will it look exactly like the preview?' },
    a: {
      d: 'We engrave the exact words and lettering you choose. The preview is a digital guide to layout and style; the real engraving is burned into the wood by laser, so its depth and tone follow the grain of your board.',
      m: 'We engrave the exact words and lettering you choose. The preview is a digital guide; the real engraving is burned in by laser, so its depth and tone follow your board’s grain.',
    },
  },
  {
    q: { d: 'How does Cash on Delivery work?', m: 'How does Cash on Delivery work?' },
    a: {
      d: `Place your order with just your name, mobile number and address. Nothing is charged online — you pay ${PRICE} in cash when the board is delivered. There are no COD charges; ${PRICE} is the final amount.`,
      m: `Order with just your name, mobile number and address. Nothing is charged online — pay ${PRICE} in cash when the board arrives. No COD charges; ${PRICE} is the final amount.`,
    },
  },
  {
    q: { d: 'When will it arrive?', m: 'When will it arrive?' },
    a: {
      d: `We dispatch within ${POLICY.dispatch} of ${DISPATCH_FROM}. Delivery usually takes ${POLICY.delivery} from ${DELIVERY_FROM}, depending on your location — and shipping is free to every serviceable PIN code.`,
      m: `Dispatched within ${POLICY.dispatch} of ${DISPATCH_FROM}, and usually delivered in ${POLICY.delivery} from ${DELIVERY_FROM}, depending on your location. Shipping is free to every serviceable PIN code.`,
    },
  },
  {
    q: { d: 'What if something isn’t right?', m: 'What if something isn’t right?' },
    a: {
      d: `Made for you, backed by us. If your board arrives damaged, defective, incorrectly engraved or materially different from the design you approved, we’ll send a free replacement or give you a full refund. Just message or email us within ${POLICY.reportWithinDays} days of delivery with a few photographs so we can put it right quickly — this doesn’t limit your statutory rights. Because each board is made especially for you, we can’t accept change-of-mind returns.`,
      m: `Made for you, backed by us. If your board arrives damaged, defective, incorrectly engraved or materially different from the design you approved, we’ll send a free replacement or give you a full refund. Message or email us within ${POLICY.reportWithinDays} days of delivery with a few photographs — this doesn’t limit your statutory rights. As each board is made especially for you, we can’t accept change-of-mind returns.`,
    },
  },
  {
    q: { d: 'Can I cancel my order?', m: 'Can I cancel my order?' },
    a: {
      d: `Yes, any time before engraving begins. WhatsApp us on ${SUPPORT.whatsappLabel} or email ${SUPPORT.email} with your order number.`,
      m: `Yes, any time before engraving begins. WhatsApp us on ${SUPPORT.whatsappLabel} or email ${SUPPORT.email}.`,
    },
  },
  {
    q: { d: 'How do I look after it?', m: 'How do I look after it?' },
    a: {
      d: 'Hand wash with mild soap, dry it straight away, and rub in a little food-safe oil now and then. Keep it out of the dishwasher and don’t leave it soaking.',
      m: 'Hand wash, dry straight away, and oil it now and then with food-safe oil. No dishwasher, no soaking.',
    },
  },
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" aria-labelledby="faq-h" className="faq">
      <div className="wrap faq-wrap">
        <div className="faq-left">
          <h2 id="faq-h" className="h2 faq-h2">
            Good <em>questions.</em>
          </h2>
          <div className="faq-contact">
            <p className="faq-more">
              <span className="only-d">
                Anything else? WhatsApp us on <a href={waHref} target="_blank" rel="noopener">{SUPPORT.whatsappLabel}</a> or write to{' '}
                <a href={mailHref}>{SUPPORT.email}</a>.
              </span>
              <span className="only-m">
                Anything else? WhatsApp <a href={waHref} target="_blank" rel="noopener">{SUPPORT.whatsappLabel}</a> or email{' '}
                <a href={mailHref}>{SUPPORT.email}</a>.
              </span>
            </p>
            <PolicyLink className="link-btn link-clay faq-policy">Shipping &amp; returns →</PolicyLink>
          </div>
        </div>
        <div className="faq-list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="faq-item">
                <h3 className="faq-q-h">
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    id={`faq-q-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>
                      <R d={f.q.d} m={f.q.m} />
                    </span>
                    <span aria-hidden="true" className={'faq-plus' + (isOpen ? ' is-open' : '')}>
                      +
                    </span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!isOpen}>
                  <p className="faq-a">
                    <R d={f.a.d} m={f.a.m} />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Final() {
  const s = useDesk();
  return (
    <section id="final" aria-labelledby="final-h" className="final">
      <div className="wrap final-wrap">
        <h2 id="final-h" className="final-h2">
          Whose story goes on <em>yours?</em>
        </h2>
        <p className="final-body only-d">
          Your board is waiting just as you left it. {PRICE} with engraving, gift box and shipping included — and you pay only when it
          arrives.
        </p>
        <div className="final-btns">
          <OrderLink className="btn btn-cream">
            <R
              d={
                <>
                  Order — pay on delivery <span aria-hidden="true">→</span>
                </>
              }
              m={<>Order — pay {PRICE} on delivery</>}
            />
          </OrderLink>
          <a href="#studio" className="btn btn-outline-light">
            Keep editing
          </a>
        </div>
        <figure className="final-fig">
          <div className="final-board">
            <BoardPreview
              side="engrave"
              mode={s.mode}
              font={s.font}
              line1={s.line1}
              line2={s.line2}
              names={s.names}
              date={s.date}
              rtitle={s.rtitle}
              rbody={s.rbody}
              ratio={1.6}
              mobileRatio={1.4}
              sizes="(max-width: 759px) 120vw, 70vw"
            />
          </div>
          <figcaption className="final-cap">
            {s.mode === 'none' ? (
              <R d="Your board, as you left it — no engraving, same gift box." m="Your board, as you left it. Digital preview." />
            ) : (
              <R d={`Your board, as you left it · ${FONT_LABEL[s.font]} lettering. Digital preview.`} m="Your board, as you left it. Digital preview." />
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/**
 * Mobile sticky order bar (HANDOFF §5.12). Hidden while the hero CTA, the Engraving Desk
 * or the final CTA is on screen, so two order buttons are never visible at once.
 * One IntersectionObserver watches all three.
 */
export function StickyBar() {
  const s = useDesk();
  const [quiet, setQuiet] = useState(true);
  const vis = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const ids = ['hero-cta', 'studio', 'final'];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        vis.current[(en.target as HTMLElement).id] = en.isIntersecting;
      });
      setQuiet(Object.values(vis.current).some(Boolean));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={'sticky-bar' + (quiet ? ' is-quiet' : '')} aria-hidden={quiet || undefined} inert={quiet}>
      <div className="sticky-price">
        <span className="sticky-amt">{PRICE}</span>
        <span className="sticky-cod">Cash on Delivery</span>
      </div>
      {s.touched ? (
        <OrderLink className="btn btn-clay sticky-btn">Order — pay on delivery</OrderLink>
      ) : (
        <a href="#studio" className="btn btn-clay sticky-btn">
          Personalize your board
        </a>
      )}
    </div>
  );
}

/** Fires the product_view event once (no-op without consent). */
export function ProductView() {
  useEffect(() => {
    track('product_view');
  }, []);
  return null;
}
