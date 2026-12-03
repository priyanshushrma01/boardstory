import Link from 'next/link';
import { Suspense } from 'react';
import { MODE_LABEL } from '@/lib/engraving';
import { adminRepo, parseRef } from '@/server/admin';
import type { OrderFilters } from '@/server/admin/repository';
import { requireStaff } from '@/server/admin/session';
import {
  DESIGN_LABEL,
  DESIGN_STATUSES,
  SERVICEABILITIES,
  SERVICEABILITY_LABEL,
  STATUSES,
  STATUS_LABEL,
  nextStep,
} from '@/server/admin/workflow';
import type { DesignStatus, FulfillmentStatus, Serviceability } from '@/server/orders/types';
import { DesignBadge, PinBadge, StatusBadge, fmtDateTime, istDayStart } from '@/components/admin/format';

const PAGE_SIZE = 50;

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const pick = <T extends string>(v: string, allowed: readonly T[]) => (allowed.includes(v as T) ? (v as T) : undefined);
const ymd = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(istDayStart(v).getTime()) ? v : '');

/** Only enum values, dates and the order ref ever appear in the URL — never customer details. */
function parse(sp: SP) {
  const q = {
    status: pick<FulfillmentStatus>(one(sp.status), STATUSES),
    design: pick<DesignStatus>(one(sp.design), DESIGN_STATUSES),
    pin: pick<Serviceability>(one(sp.pin), SERVICEABILITIES),
    from: ymd(one(sp.from)),
    to: ymd(one(sp.to)),
    ref: parseRef(one(sp.ref)) ?? '',
    page: Math.max(1, Math.min(10_000, parseInt(one(sp.page), 10) || 1)),
  };
  const filters: OrderFilters = {
    status: q.status,
    designStatus: q.design,
    serviceability: q.pin,
    from: q.from ? istDayStart(q.from) : undefined,
    to: q.to ? new Date(istDayStart(q.to).getTime() + 86_400_000) : undefined,
    ref: q.ref || undefined,
  };
  return { q, filters, refInvalid: Boolean(one(sp.ref).trim()) && !q.ref };
}
type Q = ReturnType<typeof parse>['q'];

function href(q: Q, patch: Partial<Q>) {
  const m = { ...q, page: 1, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(m)) if (v && !(k === 'page' && v === 1)) p.set(k, String(v));
  const s = p.toString();
  return s ? `/admin?${s}` : '/admin';
}

export default function OrdersPage({ searchParams }: PageProps<'/admin'>) {
  return (
    <Suspense fallback={<p className="ad-empty" aria-busy="true">Loading orders…</p>}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: { searchParams: Promise<SP> }) {
  await requireStaff();
  const repo = await adminRepo();
  if (!repo) return <p className="ad-empty">No order database is configured. Set DATABASE_URL (see README).</p>;
  const { q, filters, refInvalid } = parse(await searchParams);
  const [{ rows, total }, counts] = await Promise.all([repo.list(filters, q.page, PAGE_SIZE), repo.statusCounts()]);
  const all = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q.design || q.pin || q.from || q.to || q.ref);

  return (
    <>
      <div className="ad-head">
        <h1 className="ad-h1">Orders</h1>
        <p className="ad-sub">
          {total} {total === 1 ? 'order' : 'orders'}
          {q.status || filtered ? (total === 1 ? ' matches' : ' match') : ''} · Cash on Delivery · times in IST
        </p>
      </div>

      <nav className="ad-tabs" aria-label="Filter by status">
        <Link href={href(q, { status: undefined })} aria-current={!q.status ? 'page' : undefined}>
          All <span>{all}</span>
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href(q, { status: s })} aria-current={q.status === s ? 'page' : undefined}>
            {STATUS_LABEL[s]} <span>{counts[s] ?? 0}</span>
          </Link>
        ))}
      </nav>

      <form className="ad-filters" action="/admin" method="get">
        {q.status && <input type="hidden" name="status" value={q.status} />}
        <label>
          <span className="ad-label">Design</span>
          <select name="design" defaultValue={q.design ?? ''}>
            <option value="">Any</option>
            {DESIGN_STATUSES.map((d) => (
              <option key={d} value={d}>
                {DESIGN_LABEL[d]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="ad-label">PIN</span>
          <select name="pin" defaultValue={q.pin ?? ''}>
            <option value="">Any</option>
            {SERVICEABILITIES.map((d) => (
              <option key={d} value={d}>
                {SERVICEABILITY_LABEL[d].replace('PIN ', '')}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="ad-label">Placed from</span>
          <input type="date" name="from" defaultValue={q.from} />
        </label>
        <label>
          <span className="ad-label">to</span>
          <input type="date" name="to" defaultValue={q.to} />
        </label>
        <label>
          <span className="ad-label">Order ref</span>
          <input name="ref" defaultValue={q.ref} placeholder="BS-12345" pattern="[Bb][Ss]-\d{5}" autoComplete="off" />
        </label>
        <div className="ad-filter-btns">
          <button type="submit" className="ad-btn ad-btn-primary">
            Apply
          </button>
          {filtered && (
            <Link className="ad-btn ad-btn-secondary" href={href(q, { design: undefined, pin: undefined, from: '', to: '', ref: '' })}>
              Clear
            </Link>
          )}
        </div>
      </form>
      {refInvalid && <p className="ad-msg ad-msg-err">Order refs look like BS-12345.</p>}

      {rows.length === 0 ? (
        <p className="ad-empty">No orders match these filters.</p>
      ) : (
        <table className="ad-table">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Placed</th>
              <th scope="col">Customer</th>
              <th scope="col">Engraving</th>
              <th scope="col">Design</th>
              <th scope="col">PIN</th>
              <th scope="col">Status</th>
              <th scope="col">Next step</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td data-k="Order">
                  <Link href={`/admin/orders/${o.ref}`} className="ad-ref">
                    {o.ref}
                  </Link>
                </td>
                <td data-k="Placed">{fmtDateTime(o.createdAt)}</td>
                <td data-k="Customer">
                  <span>
                    {o.customerName}
                    <span className="ad-dim">
                      {o.addressCity} · {o.addressPincode}
                    </span>
                  </span>
                </td>
                <td data-k="Engraving">{MODE_LABEL[o.engravingMode]}</td>
                <td data-k="Design">
                  <DesignBadge s={o.designStatus} />
                </td>
                <td data-k="PIN">
                  <PinBadge s={o.serviceability} />
                </td>
                <td data-k="Status">
                  <StatusBadge s={o.status} />
                </td>
                <td data-k="Next" className="ad-next">
                  {nextStep(o)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <nav className="ad-pager" aria-label="Pages">
          {q.page > 1 ? <Link href={href(q, { page: q.page - 1 })}>← Newer</Link> : <span />}
          <span>
            Page {q.page} of {pages}
          </span>
          {q.page < pages ? <Link href={href(q, { page: q.page + 1 })}>Older →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
