import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BoardPreview } from '@/components/BoardPreview';
import { ActionButton } from '@/components/admin/ActionButton';
import { NoteForm } from '@/components/admin/NoteForm';
import { DesignBadge, PinBadge, StatusBadge, fmtDateTime, fmtInr, fmtMobile } from '@/components/admin/format';
import type { OrderEventRow, OrderRow } from '@/db/schema';
import { FONT_LABEL, MODE_LABEL } from '@/lib/engraving';
import { adminRepo, parseRef } from '@/server/admin';
import { requireStaff } from '@/server/admin/session';
import {
  DESIGN_LABEL,
  MOVE_LABEL,
  SERVICEABILITY_LABEL,
  STATUS_LABEL,
  availableMoves,
  canReviewDesign,
  canSetServiceability,
  designBlocker,
  nextStep,
  serviceabilityBlocker,
} from '@/server/admin/workflow';
import { moveStatusAction, reviewDesignAction, setServiceabilityAction } from '../../actions';

export async function generateMetadata({ params }: PageProps<'/admin/orders/[ref]'>): Promise<Metadata> {
  return { title: parseRef((await params).ref) ?? 'Order' };
}

export default function OrderPage({ params }: PageProps<'/admin/orders/[ref]'>) {
  return (
    <>
      <Link href="/admin" className="ad-back">
        ← All orders
      </Link>
      <Suspense fallback={<p className="ad-empty" aria-busy="true">Loading order…</p>}>
        <Order params={params} />
      </Suspense>
    </>
  );
}

async function Order({ params }: { params: Promise<{ ref: string }> }) {
  await requireStaff();
  const ref = parseRef((await params).ref);
  if (!ref) notFound();
  const repo = await adminRepo();
  if (!repo) return <p className="ad-empty">No order database is configured. Set DATABASE_URL (see README).</p>;
  const o = await repo.getByRef(ref);
  if (!o) notFound();
  const events = await repo.events(o.id);
  const f = { ref: o.ref };

  return (
    <article className="ad-order">
      <header className="ad-order-head">
        <div>
          <h1 className="ad-h1">{o.ref}</h1>
          <p className="ad-sub">
            Placed {fmtDateTime(o.createdAt, true)} · {fmtInr(o.amountInr)} · Cash on Delivery
          </p>
        </div>
        <div className="ad-badges">
          <StatusBadge s={o.status} />
          <DesignBadge s={o.designStatus} />
          <PinBadge s={o.serviceability} />
        </div>
      </header>

      <div className="ad-grid">
        <div className="ad-col">
          <section className="ad-card" aria-labelledby="h-eng">
            <h2 id="h-eng" className="ad-h2">
              Engraving · {MODE_LABEL[o.engravingMode]}
            </h2>
            {o.engravingMode !== 'none' && (
              <figure className="ad-preview">
                <BoardPreview
                  mode={o.engravingMode}
                  font={o.engravingFont}
                  {...o.engraving}
                  ratio={1.5}
                  sizes="(max-width: 759px) 100vw, 560px"
                />
                <figcaption>Digital preview. The engraving is cut from the text below.</figcaption>
              </figure>
            )}
            <EngravingText o={o} />
            {canReviewDesign(o) && (
              <div className="ad-actions">
                {o.designStatus !== 'approved' && (
                  <ActionButton
                    action={reviewDesignAction}
                    fields={{ ...f, decision: 'approved' }}
                    label="Approve design"
                    variant="primary"
                    disabledReason={designBlocker(o, 'approved')}
                  />
                )}
                {o.designStatus !== 'changes_requested' && (
                  <ActionButton
                    action={reviewDesignAction}
                    fields={{ ...f, decision: 'changes_requested' }}
                    label="Request changes"
                    disabledReason={designBlocker(o, 'changes_requested')}
                  />
                )}
              </div>
            )}
          </section>
        </div>

        <div className="ad-col">
          <section className="ad-card" aria-labelledby="h-ful">
            <h2 id="h-ful" className="ad-h2">Fulfilment</h2>
            {availableMoves(o).length > 0 && (
              <p className="ad-nextline">
                Next: <strong>{nextStep(o)}</strong>
              </p>
            )}
            <div className="ad-actions">
              {availableMoves(o).map(({ to, blocker }) => (
                <ActionButton
                  key={to}
                  action={moveStatusAction}
                  fields={{ ...f, to }}
                  label={MOVE_LABEL[to]}
                  variant={to === 'cancelled' || to === 'returned' ? 'danger' : 'primary'}
                  disabledReason={blocker}
                  confirm={
                    to === 'cancelled'
                      ? `Cancel ${o.ref}? This can’t be undone.`
                      : to === 'returned'
                        ? `Mark ${o.ref} as returned? This can’t be undone.`
                        : undefined
                  }
                />
              ))}
              {availableMoves(o).length === 0 && <p className="ad-dim">This order is {STATUS_LABEL[o.status].toLowerCase()}. No further steps.</p>}
            </div>
            <Timestamps o={o} />
          </section>

          <section className="ad-card" aria-labelledby="h-pin">
            <h2 id="h-pin" className="ad-h2">Delivery PIN · {o.addressPincode}</h2>
            <p>
              <PinBadge s={o.serviceability} />
            </p>
            {canSetServiceability(o) ? (
              <div className="ad-actions">
                {o.serviceability !== 'serviceable' && (
                  <ActionButton
                    action={setServiceabilityAction}
                    fields={{ ...f, value: 'serviceable' }}
                    label="Mark serviceable"
                    variant="primary"
                    disabledReason={serviceabilityBlocker(o, 'serviceable')}
                  />
                )}
                {o.serviceability !== 'unserviceable' && (
                  <ActionButton
                    action={setServiceabilityAction}
                    fields={{ ...f, value: 'unserviceable' }}
                    label="Mark unserviceable"
                    disabledReason={serviceabilityBlocker(o, 'unserviceable')}
                  />
                )}
              </div>
            ) : (
              <p className="ad-dim">Checked before confirmation.</p>
            )}
          </section>

          <section className="ad-card" aria-labelledby="h-cus">
            <h2 id="h-cus" className="ad-h2">Customer</h2>
            <p className="ad-strong">{o.customerName}</p>
            <p>
              <a href={`tel:${o.customerMobile}`}>{fmtMobile(o.customerMobile)}</a>
            </p>
            <address className="ad-address">
              {o.addressHouse}
              <br />
              {o.addressArea}
              {o.addressLandmark && (
                <>
                  <br />
                  {o.addressLandmark}
                </>
              )}
              <br />
              {o.addressCity}, {o.addressState} {o.addressPincode}
            </address>
          </section>

          <section className="ad-card">
            <NoteForm orderRef={o.ref} note={o.internalNote ?? ''} />
          </section>

          <section className="ad-card" aria-labelledby="h-his">
            <h2 id="h-his" className="ad-h2">History</h2>
            <History events={events} createdAt={o.createdAt} />
          </section>
        </div>
      </div>
    </article>
  );
}

function EngravingText({ o }: { o: OrderRow }) {
  const e = o.engraving;
  const rows: [string, string][] =
    o.engravingMode === 'message'
      ? [['Line 1', e.line1], ['Line 2', e.line2]]
      : o.engravingMode === 'wedding'
        ? [['Names', e.names], ['Date', e.date]]
        : o.engravingMode === 'recipe'
          ? [['Title', e.rtitle]]
          : [];
  const steps = o.engravingMode === 'recipe' ? e.rbody.split('\n').map((t) => t.trim()).filter(Boolean) : [];
  if (o.engravingMode === 'none') return <p>No engraving — the board arrives unmarked.</p>;
  return (
    <dl className="ad-dl">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd className="ad-engrave">{v || <span className="ad-dim">(blank)</span>}</dd>
        </div>
      ))}
      {o.engravingMode === 'recipe' && (
        <div>
          <dt>Recipe</dt>
          <dd>
            <ol className="ad-steps">
              {steps.map((t, i) => (
                <li key={i} className="ad-engrave">
                  {t}
                </li>
              ))}
            </ol>
          </dd>
        </div>
      )}
      <div>
        <dt>Lettering</dt>
        <dd>{FONT_LABEL[o.engravingFont]}</dd>
      </div>
      <div>
        <dt>Spelling</dt>
        <dd>{o.spellingConfirmed ? 'Confirmed by the customer at checkout' : 'Not confirmed'}</dd>
      </div>
    </dl>
  );
}

function Timestamps({ o }: { o: OrderRow }) {
  const t: [string, Date | null][] = [
    ['Placed', o.createdAt],
    ['Confirmed', o.confirmedAt],
    ['Dispatched', o.dispatchedAt],
    ['Delivered', o.deliveredAt],
    ['Cancelled', o.cancelledAt],
    ['Returned', o.returnedAt],
  ];
  return (
    <dl className="ad-dl ad-times">
      {t
        .filter(([, d]) => d)
        .map(([k, d]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{fmtDateTime(d!, true)}</dd>
          </div>
        ))}
    </dl>
  );
}

const LABELS = {
  status: STATUS_LABEL as Record<string, string>,
  design: DESIGN_LABEL as Record<string, string>,
  serviceability: SERVICEABILITY_LABEL as Record<string, string>,
};

function History({ events, createdAt }: { events: OrderEventRow[]; createdAt: Date }) {
  return (
    <ol className="ad-history">
      <li>
        <time>{fmtDateTime(createdAt)}</time> Order placed by the customer
      </li>
      {events.map((e) => (
        <li key={e.id}>
          <time>{fmtDateTime(e.at)}</time>{' '}
          {e.kind === 'note' ? (
            'Note updated'
          ) : (
            <>
              {e.kind === 'status' ? 'Status' : e.kind === 'design' ? 'Design' : 'PIN'}: {LABELS[e.kind][e.fromValue ?? ''] ?? e.fromValue} →{' '}
              <strong>{LABELS[e.kind][e.toValue ?? ''] ?? e.toValue}</strong>
            </>
          )}{' '}
          <span className="ad-dim">by {e.actor}</span>
        </li>
      ))}
    </ol>
  );
}
