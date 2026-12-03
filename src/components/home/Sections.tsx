import Image from 'next/image';
import Link from 'next/link';
import boxLife from '@/assets/box-life.jpg';
import chopTop from '@/assets/chop-top.jpg';
import unboxing from '@/assets/unboxing.jpg';
import { BoardPreview } from '@/components/BoardPreview';
import { R } from '@/components/R';
import { PolicyLink } from '@/components/policy/PolicyProvider';
import { DISPATCH_FROM, POLICY, SUPPORT, mailHref, waHref } from '@/config/site';
import { PRICE } from '@/lib/format';

export function Header() {
  return (
    <header className="site-head wrap">
      <a href="#top" className="wordmark">
        boardstory.
      </a>
      <nav className="site-nav only-d" aria-label="Primary">
        <a href="#craft">The board</a>
        <a href="#gift">Gifting</a>
        <a href="#ideas">Ideas</a>
        <a href="#faq">FAQs</a>
      </nav>
      <a href="#studio" className="pill pill-outline head-pill">
        <R d={`Personalize · ${PRICE}`} m={`${PRICE} · Personalize`} />
      </a>
    </header>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-h" className="hero wrap">
      <div className="hero-text">
        <p className="hero-eyebrow">
          <span className="only-d">The Heritage Board</span>
          <span aria-hidden="true" className="hero-dot only-d" />
          <span className="hero-eyebrow-sub">Personalised acacia chopping board</span>
        </p>
        <h1 id="hero-h" className="hero-h1">
          One board.
          <br />
          <em>A lifetime of stories.</em>
        </h1>
        <p className="hero-sub only-d">
          Natural acacia, made to be used and kept. Chop on one side. Engrave your names, a wedding date or a family recipe on the
          other.
        </p>

        <div className="receipt only-d">
          <div className="receipt-top">
            <span className="receipt-price">{PRICE}</span>
            <span className="receipt-note">Free shipping · No COD charges</span>
          </div>
          <div className="receipt-cells">
            <div>
              <span className="k">Engraving</span>
              <span className="v">Complimentary</span>
            </div>
            <div>
              <span className="k">Packaging</span>
              <span className="v">Gift-ready box</span>
            </div>
            <div>
              <span className="k">Payment</span>
              <span className="v">Cash on Delivery</span>
            </div>
          </div>
        </div>

        <div className="receipt-m only-m">
          <div className="receipt-m-top">
            <span className="receipt-m-price">{PRICE}</span>
            <span className="receipt-m-note">engraving &amp; gift box included</span>
          </div>
          <div className="receipt-m-cells">
            <span>Free engraving</span>
            <span>Gift-ready box</span>
            <span>Cash on Delivery</span>
          </div>
        </div>

        <div className="hero-cta-row">
          <a id="hero-cta" href="#studio" className="btn btn-clay btn-hero">
            Personalize your board <span aria-hidden="true">→</span>
          </a>
          <span className="hero-helper only-d">See your words on the board before you order.</span>
        </div>
      </div>

      <div className="hero-visual">
        <figure className="hero-fig">
          <div className="hero-board">
            <BoardPreview
              side="engrave"
              mode="wedding"
              font="elegant"
              names="Meera & Aarav"
              date="14 · 02 · 2026"
              ratio={1.42}
              mobileRatio={1.36}
              sizes="(max-width: 759px) 140vw, 75vw"
              preload
            />
            <span className="hero-chip only-m">Engraving shown as a preview</span>
          </div>
          <div className="hero-box">
            <Image
              src={boxLife}
              alt="The Boardstory gift box, deep brown with the wordmark, on a sunlit counter"
              sizes="(max-width: 759px) 132px, 300px"
            />
            <p>
              <R d="Arrives in our signature gift box" m="Arrives gift-boxed" />
            </p>
          </div>
          <figcaption className="hero-cap only-d">
            Meera &amp; Aarav, on the engraving side. Shown as a digital preview — try yours below.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: '01',
    t: 'Write it',
    d: 'A name, a wedding date or a family recipe — in Hindi or English.',
    m: 'A name, a wedding date or a family recipe — Hindi or English.',
  },
  {
    n: '02',
    t: 'See it',
    d: 'Preview it on the board in Classic, Modern or Elegant lettering.',
    m: 'Preview it on the board in the lettering you like.',
  },
  {
    n: '03',
    t: 'Order it',
    d: 'Just your name, mobile and address. Nothing to pay online.',
    m: 'Name, mobile, address. Nothing to pay online.',
  },
  {
    n: '04',
    t: 'Pay at the door',
    d: `Dispatched within ${POLICY.dispatch} of ${DISPATCH_FROM}, free. Pay ${PRICE} in cash on arrival.`,
    m: `Dispatched within ${POLICY.dispatch} of ${DISPATCH_FROM}, free. Pay ${PRICE} in cash on arrival.`,
    clay: true,
  },
];

export function How() {
  return (
    <section id="how" aria-labelledby="how-h" className="how wrap">
      <div className="how-head">
        <h2 id="how-h" className="h2 how-h2">
          From your words to your door, <em>in four steps.</em>
        </h2>
        <p className="how-side only-d">No online payment, no account. You only pay when the board is in your hands.</p>
      </div>
      <ol className="how-steps">
        {STEPS.map((st) => (
          <li key={st.n}>
            <span className={'how-n' + (st.clay ? ' clay' : '')}>{st.n}</span>
            <span className="how-body">
              <span className="how-t">{st.t}</span>
              <span className="how-d">
                <R d={st.d} m={st.m} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <div className="promise">
        <div className="promise-head">
          <p className="eyebrow eyebrow-sm">Our promise</p>
          <p className="promise-title">
            Made for you. <em className="nowrap">Backed by us.</em>
          </p>
        </div>
        <p className="promise-body">
          <R
            d="If your board arrives damaged or we get your personalization wrong, we’ll make it right — at no extra cost. Shipping is free, there are no COD charges, and you can cancel any time before engraving begins."
            m="If your board arrives damaged or we get your personalization wrong, we’ll make it right — at no extra cost. Free shipping, no COD charges, and you can cancel before engraving begins."
          />
        </p>
        <PolicyLink className="link-btn promise-link">Shipping &amp; returns →</PolicyLink>
      </div>
    </section>
  );
}

const CRAFT = [
  {
    n: 'i.',
    t: 'Natural acacia',
    d: 'A warm, flowing grain in deep honey and chocolate tones. Every board’s pattern is its own, so no two engravings sit on quite the same wood.',
    m: 'A warm, flowing grain in deep honey and chocolate tones — every board’s pattern is its own.',
  },
  {
    n: 'ii.',
    t: 'Made for the everyday',
    d: 'A juice groove catches what runs off the chopping side. Recessed grips make it easy to lift, flip and carry to the table.',
    m: 'A juice groove catches what runs off. Recessed grips make it easy to lift and flip.',
  },
  {
    n: 'iii.',
    t: 'Engraved where knives don’t go',
    d: 'Your words go on the flat reverse, so daily chopping never touches them. Serve on it, display it, or keep it for the stories.',
    m: 'Your words sit on the flat reverse, so daily chopping never touches them.',
  },
];

export function Craft() {
  return (
    <section id="craft" aria-labelledby="craft-h" className="craft">
      <div className="wrap craft-head">
        <h2 id="craft-h" className="h2 craft-h2">
          Two sides. <em>One for every day, one for ever.</em>
        </h2>
        <p className="craft-side only-d">Flip it to chop. Flip it back to serve, display, or simply remember.</p>
      </div>
      <div className="diptych">
        <figure className="dip-use">
          <Image
            src={chopTop}
            alt="Chopping side from above: juice groove around the edge, on a counter with onion and tomatoes"
            sizes="(max-width: 759px) 90vw, 50vw"
          />
          <figcaption className="dip-cap">
            <span className="dip-cap-t">The side you use</span>
            <span className="dip-cap-s only-d">Juice groove · recessed grips</span>
          </figcaption>
        </figure>
        <figure className="dip-keep">
          <BoardPreview
            side="engrave"
            mode="message"
            font="classic"
            line1="The Iyers"
            line2="Our first home · 2026"
            ratio={1.914}
            mobileRatio={1.5}
            sizes="(max-width: 759px) 120vw, 70vw"
          />
          <figcaption className="dip-cap">
            <span className="dip-cap-t">The side you keep</span>
            <span className="dip-cap-s only-d">Flat reverse · engraved by laser</span>
          </figcaption>
        </figure>
      </div>
      <div className="wrap craft-cols">
        {CRAFT.map((c) => (
          <div key={c.n} className="craft-col">
            <span className="craft-n">{c.n}</span>
            <span className="craft-body">
              <span className="craft-t">{c.t}</span>
              <span className="craft-d">
                <R d={c.d} m={c.m} />
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

const IN_BOX = [
  { d: 'Your board, wrapped in tissue and tied with twine', m: 'Your board, in tissue and twine' },
  { d: 'A boardstory tag', m: 'A boardstory tag' },
  { d: 'A care card, so it lasts', m: 'A care card, so it lasts' },
  { d: 'A thank-you card', m: 'A thank-you card' },
  { d: 'A welcome note inside the lid', m: 'A welcome note inside the lid' },
  { d: 'All in our signature brown box', m: 'All in our signature brown box' },
];

export function Gift() {
  return (
    <section id="gift" aria-labelledby="gift-h" className="gift">
      <Image
        src={boxLife}
        alt="The Boardstory gift box on a sunlit stone counter, a folded striped cloth beside it"
        className="gift-band"
        sizes="100vw"
      />
      <div className="wrap gift-row">
        <div className="gift-card">
          <p className="eyebrow">Signature packaging</p>
          <h2 id="gift-h" className="h2 gift-h2">
            Opened like a gift. <em>Because it is one.</em>
          </h2>
          <p className="gift-body">
            <R
              d="Every board leaves us boxed and ready to hand over — no wrapping paper, no extra step. If it’s going straight to someone else, it already looks the part."
              m="Every board leaves us boxed and ready to hand over — no wrapping needed."
            />
          </p>
        </div>
        <div className="gift-side">
          <Image
            src={unboxing}
            alt="The open gift box: a board wrapped in tissue and tied with twine, a welcome note in the lid, a care card and a thank-you card"
            className="gift-unbox"
            sizes="(max-width: 759px) 90vw, 45vw"
          />
          <ol className="inbox">
            {IN_BOX.map((ib, i) => (
              <li key={i}>
                <span className="inbox-n">{i + 1}</span>
                <span>
                  <R d={ib.d} m={ib.m} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const SPECS = [
  { k: 'Wood', d: 'Natural acacia', m: 'Natural acacia' },
  { k: 'Size', d: '35 × 25 cm', m: '35 × 25 cm' },
  { k: 'Thickness', d: '2.2 cm', m: '2.2 cm' },
  { k: 'Chopping side', d: 'Juice groove, recessed grips', m: 'Juice groove, recessed grips' },
  { k: 'Engraving side', d: 'Flat reverse, laser engraved', m: 'Flat reverse, laser engraved' },
  { k: 'Comes in', d: 'Signature gift box with care card', m: 'Signature gift box' },
];
const CARE = [
  { t: 'Hand wash only.', d: 'Warm water and mild soap — never the dishwasher.', m: 'Warm water, mild soap — never the dishwasher.' },
  { t: 'Dry it straight away.', d: 'Wipe it down and stand it up to air.', m: 'Wipe it and stand it up to air.' },
  { t: 'Oil it now and then.', d: 'A little food-safe oil keeps the wood rich and the engraving crisp.', m: 'A little food-safe oil keeps the wood rich.' },
];

export function Care() {
  return (
    <section id="care" aria-labelledby="care-h" className="care wrap">
      <figure className="care-fig">
        <svg
          className="only-d"
          viewBox="0 0 668 430"
          role="img"
          aria-label="Line drawing of the board: 35 centimetres long, 25 centimetres wide, 2.2 centimetres thick, with a juice groove and recessed grips"
        >
          <g fill="none" stroke="#2B1A11" strokeWidth="1.4">
            <rect x="70" y="40" width="490" height="300" rx="16" />
            <rect x="92" y="62" width="446" height="256" rx="10" strokeDasharray="5 5" stroke="#A4492A" />
            <rect x="74" y="160" width="12" height="60" rx="6" />
            <rect x="544" y="160" width="12" height="60" rx="6" />
            <rect x="70" y="378" width="490" height="31" rx="6" />
          </g>
          <g stroke="#6E5546" strokeWidth="1" fill="#6E5546">
            <line x1="70" y1="20" x2="560" y2="20" />
            <line x1="70" y1="14" x2="70" y2="26" />
            <line x1="560" y1="14" x2="560" y2="26" />
            <line x1="590" y1="40" x2="590" y2="340" />
            <line x1="584" y1="40" x2="596" y2="40" />
            <line x1="584" y1="340" x2="596" y2="340" />
            <line x1="590" y1="378" x2="590" y2="409" />
            <line x1="584" y1="378" x2="596" y2="378" />
            <line x1="584" y1="409" x2="596" y2="409" />
          </g>
          <g fontFamily="var(--font-figtree), sans-serif" fontSize="15" fill="#2B1A11">
            <text x="315" y="14" textAnchor="middle" style={{ paintOrder: 'stroke' }} stroke="#F6EEE3" strokeWidth="8">
              35 cm
            </text>
            <text x="604" y="195">25 cm</text>
            <text x="604" y="399">2.2 cm</text>
            <text x="315" y="194" textAnchor="middle" fill="#A4492A" style={{ fontSize: 13, fontStyle: 'italic' }}>
              juice groove
            </text>
            <text x="100" y="244" fill="#6E5546" style={{ fontSize: 12 }}>
              grip
            </text>
            <text x="315" y="370" textAnchor="middle" fill="#6E5546" style={{ fontSize: 12 }}>
              side profile
            </text>
          </g>
        </svg>
        <svg className="only-m" viewBox="0 0 356 270" role="img" aria-label="Line drawing of the board: 35 by 25 centimetres, 2.2 centimetres thick">
          <g fill="none" stroke="#2B1A11" strokeWidth="1.2">
            <rect x="10" y="34" width="280" height="172" rx="10" />
            <rect x="23" y="47" width="254" height="146" rx="6" strokeDasharray="4 4" stroke="#A4492A" />
            <rect x="13" y="104" width="7" height="34" rx="3.5" />
            <rect x="280" y="104" width="7" height="34" rx="3.5" />
            <rect x="10" y="234" width="280" height="18" rx="4" />
          </g>
          <g stroke="#6E5546" strokeWidth="1">
            <line x1="10" y1="18" x2="290" y2="18" />
            <line x1="10" y1="13" x2="10" y2="23" />
            <line x1="290" y1="13" x2="290" y2="23" />
            <line x1="308" y1="34" x2="308" y2="206" />
            <line x1="303" y1="34" x2="313" y2="34" />
            <line x1="303" y1="206" x2="313" y2="206" />
            <line x1="308" y1="234" x2="308" y2="252" />
            <line x1="303" y1="234" x2="313" y2="234" />
            <line x1="303" y1="252" x2="313" y2="252" />
          </g>
          <g fontFamily="var(--font-figtree), sans-serif" fill="#2B1A11" fontSize="12">
            <text x="150" y="12" textAnchor="middle">35 cm</text>
            <text x="318" y="124">25 cm</text>
            <text x="318" y="247">2.2 cm</text>
            <text x="150" y="124" textAnchor="middle" fill="#A4492A" style={{ fontStyle: 'italic', fontSize: 11 }}>
              juice groove
            </text>
          </g>
        </svg>
      </figure>
      <div className="care-text">
        <div className="care-intro">
          <p className="eyebrow">Dimensions &amp; care</p>
          <h2 id="care-h" className="h2 care-h2">
            Big enough for a full <em>sabzi prep.</em>
          </h2>
        </div>
        <dl className="specs">
          {SPECS.map((sp) => (
            <div key={sp.k} className="spec-row">
              <dt>{sp.k}</dt>
              <dd>
                <R d={sp.d} m={sp.m} />
              </dd>
            </div>
          ))}
        </dl>
        <div className="care-how">
          <p className="care-title">Caring for it</p>
          <ul className="care-list">
            {CARE.map((c) => (
              <li key={c.t}>
                <span aria-hidden="true" className="dash" />
                <span>
                  <strong>{c.t}</strong> <R d={c.d} m={c.m} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap foot-inner">
        <div>
          <p className="foot-mark">boardstory.</p>
          <p className="foot-tag">Every board tells a story.</p>
        </div>
        <nav aria-label="Footer" className="foot-nav">
          <Link href="/#craft" className="only-d">
            The board
          </Link>
          <Link href="/#care" className="only-d">
            Care
          </Link>
          <Link href="/#faq" className="only-d">
            FAQs
          </Link>
          <PolicyLink className="link-btn foot-policy">Shipping &amp; returns</PolicyLink>
          <a href={waHref} target="_blank" rel="noopener">
            WhatsApp {SUPPORT.whatsappLabel}
          </a>
          <a href={mailHref}>{SUPPORT.email}</a>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <p className="foot-fine">
          © 2026 Boardstory. Product photographs are concept images; engravings are shown as digital previews.
          <span className="foot-legal">
            <Link href="/shipping-policy">Shipping policy</Link> · <Link href="/returns-cancellation">Returns &amp; cancellation</Link> ·{' '}
            <Link href="/terms">Terms &amp; conditions</Link> · <Link href="/privacy">Privacy policy</Link>
          </span>
        </p>
      </div>
    </footer>
  );
}
