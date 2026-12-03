'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BoardPreview } from '@/components/BoardPreview';
import { track } from '@/lib/analytics';
import { FONT_LABEL, engravingLines, engravingShort, validateEngraving } from '@/lib/engraving';
import { toEngraving, useDesk } from '@/lib/engraving-store';
import { PRICE } from '@/lib/format';
import { saveLastOrder } from '@/lib/last-order';
import {
  FIELD_MAX,
  SPELLING_ERROR,
  normaliseMobile,
  validateCustomer,
  type FieldErrors,
  type FieldKey,
} from '@/lib/order-validation';
import { useHydrated } from '@/lib/use-hydrated';
import { PromiseNote } from './PromiseNote';

type Vals = Record<FieldKey, string>;

const FIELDS: {
  k: FieldKey;
  label: string;
  ph?: string;
  im?: 'text' | 'numeric' | 'tel';
  ac: string;
  full?: boolean;
  group: 'contact' | 'address';
}[] = [
  { k: 'name', label: 'Full name', ph: 'Who will receive it?', ac: 'name', group: 'contact' },
  { k: 'mobile', label: 'Mobile number', ph: '10 digits', im: 'tel', ac: 'tel-national', group: 'contact' },
  { k: 'pincode', label: 'Pincode', ph: '6 digits', im: 'numeric', ac: 'postal-code', group: 'address' },
  { k: 'city', label: 'City', ac: 'address-level2', group: 'address' },
  { k: 'house', label: 'Flat, house no., building', ac: 'address-line1', full: true, group: 'address' },
  { k: 'area', label: 'Street, area, locality', ac: 'address-line2', full: true, group: 'address' },
  { k: 'landmark', label: 'Landmark (optional)', ph: 'Helps the courier find you', ac: 'address-line3', group: 'address' },
  { k: 'state', label: 'State', ac: 'address-level1', group: 'address' },
];
const ORDER: FieldKey[] = FIELDS.map((f) => f.k);

export function CheckoutForm() {
  const desk = useDesk();
  const hydrated = useHydrated();
  const router = useRouter();
  const o = toEngraving(desk);
  const needsCheck = o.mode !== 'none';

  const [v, setV] = useState<Vals>({ name: '', mobile: '', pincode: '', city: '', house: '', area: '', landmark: '', state: '' });
  const [checked, setChecked] = useState(false);
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const checkRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    track('checkout_initiated', { mode: desk.mode, font: desk.font });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clientErrors = validateCustomer({ name: v.name, mobile: v.mobile }, v);
  const errors: FieldErrors = tried ? { ...clientErrors, ...serverErrors } : {};
  const checkErr = tried && needsCheck && !checked;

  const focusFirst = (errs: FieldErrors, spelling: boolean) => {
    const first = ORDER.find((k) => errs[k]);
    const el = first ? formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`) : spelling ? checkRef.current : null;
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setTried(true);
    setServerErrors({});
    setFormError('');
    const bad = Object.keys(clientErrors).length > 0;
    const spellingMissing = needsCheck && !checked;
    if (bad || spellingMissing) {
      focusFirst(clientErrors, spellingMissing);
      return;
    }
    const eng = validateEngraving(o);
    if (!eng.ok) {
      setFormError('Your engraving is empty — add your words, or choose “No engraving”.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          engraving: eng.value,
          customer: { name: v.name, mobile: v.mobile },
          address: { pincode: v.pincode, city: v.city, house: v.house, area: v.area, landmark: v.landmark, state: v.state },
          spellingConfirmed: needsCheck ? checked : false,
          company_website: honeypot.current?.value ?? '',
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ref?: string; error?: string; errors?: FieldErrors; field?: string };
      if (res.ok && data.ref) {
        saveLastOrder({
          ref: data.ref,
          name: v.name.trim(),
          mobile: normaliseMobile(v.mobile),
          address: {
            house: v.house.trim(),
            area: v.area.trim(),
            landmark: v.landmark.trim(),
            city: v.city.trim(),
            state: v.state.trim(),
            pincode: v.pincode.replace(/\D/g, ''),
          },
          engraving: eng.value,
        });
        track('cod_order_placed', { mode: eng.value.mode, font: eng.value.font });
        router.push('/order/' + encodeURIComponent(data.ref));
        return;
      }
      if (data.errors) {
        setServerErrors(data.errors);
        focusFirst(data.errors, false);
      }
      if (data.field === 'engraving') setFormError('Your engraving is empty — add your words, or choose “No engraving”.');
      else if (data.field === 'spelling') setFormError(SPELLING_ERROR);
      else if (!data.errors) setFormError(data.error || 'We couldn’t place your order just now. Please try again.');
      setBusy(false);
    } catch {
      setFormError('We couldn’t reach our server. Please check your connection and try again.');
      setBusy(false);
    }
  };

  const field = (f: (typeof FIELDS)[number]) => {
    const err = errors[f.k];
    const input = (
      <input
        className="ck-input"
        name={f.k}
        id={'ck-' + f.k}
        value={v[f.k]}
        onChange={(e) => {
          const val = f.k === 'pincode' ? e.target.value.replace(/\D/g, '') : e.target.value;
          setV((p) => ({ ...p, [f.k]: val }));
          if (serverErrors[f.k]) setServerErrors((p) => ({ ...p, [f.k]: undefined }));
        }}
        placeholder={f.ph}
        inputMode={f.im ?? 'text'}
        type={f.k === 'mobile' ? 'tel' : 'text'}
        autoComplete={f.ac}
        maxLength={f.k === 'mobile' ? 14 : FIELD_MAX[f.k]}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? 'ck-err-' + f.k : undefined}
        required={f.k !== 'landmark'}
      />
    );
    return (
      <div key={f.k} className={'ck-field' + (f.full ? ' ck-full' : '')}>
        <label htmlFor={'ck-' + f.k} className="ck-label">
          {f.label}
        </label>
        {f.k === 'mobile' ? (
          <span className={'ck-prefixed' + (err ? ' is-err' : '')}>
            <span className="ck-prefix" aria-hidden="true">
              +91
            </span>
            {input}
          </span>
        ) : (
          <span className={'ck-plain' + (err ? ' is-err' : '')}>{input}</span>
        )}
        {err && (
          <span id={'ck-err-' + f.k} className="ck-err">
            {err}
          </span>
        )}
      </div>
    );
  };

  const lines = engravingLines(o);

  return (
    <main className="ck-main">
      <div className="ck-summary-m only-m" style={{ visibility: hydrated ? 'visible' : 'hidden' }}>
        <div className="ck-thumb">
          <BoardPreview side="engrave" {...o} ratio={1.45} sizes="200px" />
        </div>
        <div className="ck-summary-m-text">
          <span className="ck-summary-m-title">The Heritage Board</span>
          <span className="ck-summary-m-eng">{engravingShort(o)}</span>
          <span className="ck-summary-m-price">
            <strong>{PRICE}</strong> · pay on delivery
          </span>
          <Link href="/#studio" className="ck-edit">
            Edit engraving
          </Link>
        </div>
      </div>

      <div className="ck-cols">
        <form ref={formRef} className="ck-form" onSubmit={submit} noValidate>
          <div>
            <p className="ck-eyebrow">Cash on Delivery · nothing to pay now</p>
            <h1 className="ck-h1">
              Where should your board <em>go?</em>
            </h1>
          </div>

          <fieldset className="ck-fs">
            <legend className="ck-legend">Your details</legend>
            <div className="ck-grid">{FIELDS.filter((f) => f.group === 'contact').map(field)}</div>
          </fieldset>

          <fieldset className="ck-fs">
            <legend className="ck-legend">Delivery address</legend>
            <div className="ck-grid">{FIELDS.filter((f) => f.group === 'address').map(field)}</div>
          </fieldset>

          <div className="ck-hp" aria-hidden="true">
            <label>
              Company website
              <input ref={honeypot} name="company_website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <fieldset className="ck-fs">
            <legend className="ck-legend">Payment</legend>
            <div className="ck-cod">
              <span aria-hidden="true" className="ck-radio">
                <span />
              </span>
              <span className="ck-cod-text">
                <span className="ck-cod-title">Cash on Delivery</span>
                <span className="ck-cod-body">
                  Pay {PRICE} in cash when your board reaches you. No COD charges, no card, no UPI — nothing to pay today.
                </span>
              </span>
            </div>
          </fieldset>

          {needsCheck && (
            <label className="ck-check">
              <input
                ref={checkRef}
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                aria-invalid={checkErr || undefined}
                aria-describedby={checkErr ? 'ck-err-spelling' : undefined}
              />
              <span>
                I’ve checked the spelling. Please engrave <strong>exactly</strong> as shown in my preview.
                {checkErr && (
                  <span id="ck-err-spelling" className="ck-err ck-err-block">
                    {SPELLING_ERROR}
                  </span>
                )}
              </span>
            </label>
          )}

          <div className="ck-submit-wrap">
            {formError && (
              <p className="ck-form-err" role="alert">
                {formError}{' '}
                {formError.startsWith('Your engraving') && <Link href="/#studio">Edit engraving</Link>}
              </p>
            )}
            <button type="submit" className="btn btn-clay ck-submit" disabled={busy} aria-busy={busy || undefined}>
              <span>{`Place order — pay ${PRICE} on delivery`}</span>
            </button>
            <p className="ck-fine">Free shipping · No COD charges · No account needed</p>
          </div>

          <PromiseNote className="ck-promise ck-promise-card only-m" />
        </form>

        <aside aria-label="Order summary" className="ck-aside only-d" style={{ visibility: hydrated ? 'visible' : 'hidden' }}>
          <BoardPreview side="engrave" {...o} ratio={1.5} sizes="460px" />
          <div className="ck-aside-head">
            <div>
              <p className="ck-aside-title">The Heritage Board</p>
              <p className="ck-aside-sub">Natural acacia · 35 × 25 × 2.2 cm · reversible</p>
            </div>
            <Link href="/#studio" className="ck-edit">
              Edit
            </Link>
          </div>
          <div className="ck-aside-eng">
            <p className="ck-aside-k">Your engraving · {FONT_LABEL[o.font]}</p>
            {lines.map((l, i) => (
              <p key={i} className="ck-aside-line">
                {l}
              </p>
            ))}
          </div>
          <div className="ck-rows">
            <div>
              <span>Heritage Board</span>
              <span>{PRICE}</span>
            </div>
            <div className="m">
              <span>Laser engraving</span>
              <span>Complimentary</span>
            </div>
            <div className="m">
              <span>Signature gift box</span>
              <span>Included</span>
            </div>
            <div className="m">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="m">
              <span>COD charges</span>
              <span>None</span>
            </div>
          </div>
          <div className="ck-total">
            <span>To pay on delivery</span>
            <span className="ck-total-amt">{PRICE}</span>
          </div>
          <p className="ck-total-note">The final amount — nothing more to pay.</p>
          <PromiseNote className="ck-promise" />
        </aside>
      </div>
    </main>
  );
}
