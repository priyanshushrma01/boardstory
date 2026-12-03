import { DESIGN_LABEL, SERVICEABILITY_LABEL, STATUS_LABEL } from '@/server/admin/workflow';
import type { DesignStatus, FulfillmentStatus, Serviceability } from '@/server/orders/types';

const IST = 'Asia/Kolkata';
const dt = new Intl.DateTimeFormat('en-IN', { timeZone: IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const dty = new Intl.DateTimeFormat('en-IN', { timeZone: IST, day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const day = new Intl.DateTimeFormat('en-CA', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit' });

/** All admin times are shown in IST. */
export const fmtDateTime = (d: Date, withYear = false) => (withYear ? dty : dt).format(d);
/** YYYY-MM-DD in IST (for <input type=date>). */
export const isoDayIST = (d: Date) => day.format(d);
/** Start of an IST calendar day, as an instant. */
export const istDayStart = (ymd: string) => new Date(`${ymd}T00:00:00+05:30`);

export const fmtInr = (n: number) => '₹' + n.toLocaleString('en-IN');

/** +919000000001 → +91 90000 00001 */
export const fmtMobile = (m: string) => (/^\+91\d{10}$/.test(m) ? `+91 ${m.slice(3, 8)} ${m.slice(8)}` : m);

export function StatusBadge({ s }: { s: FulfillmentStatus }) {
  return <span className={`ad-badge ad-st-${s}`}>{STATUS_LABEL[s]}</span>;
}
export function DesignBadge({ s }: { s: DesignStatus }) {
  return <span className={`ad-badge ad-ds-${s}`}>{DESIGN_LABEL[s]}</span>;
}
export function PinBadge({ s }: { s: Serviceability }) {
  return <span className={`ad-badge ad-sv-${s}`}>{SERVICEABILITY_LABEL[s]}</span>;
}
