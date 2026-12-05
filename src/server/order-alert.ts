import 'server-only';
import { engravingShort } from '@/lib/engraving';
import type { StoredOrder } from './orders/types';

/**
 * Emails Boardstory when a new order arrives, via Resend's HTTP API.
 * Off unless RESEND_API_KEY and ORDER_ALERT_EMAIL are set. Never throws.
 * Carries the ref, engraving and city/PIN only; customer name, mobile and address stay in /admin.
 */
export async function sendOrderAlert(order: StoredOrder, origin: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_ALERT_EMAIL;
  if (!key || !to) return;
  const from = process.env.ORDER_ALERT_FROM || 'Boardstory orders <onboarding@resend.dev>';
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const link = `${origin}/admin/orders/${order.ref}`;
  const rows: [string, string][] = [
    ['Order', order.ref],
    ['Engraving', `${engravingShort(order.engraving)} (${order.engraving.mode}, ${order.engraving.font})`],
    ['Deliver to', `${order.address.city} ${order.address.pincode}`],
    ['Amount', `₹${order.amountInr.toLocaleString('en-IN')}, Cash on Delivery`],
  ];
  const html =
    `<p>New order on Boardstory.</p><table cellpadding="4">` +
    rows.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('') +
    `</table><p><a href="${esc(link)}">Open in admin</a></p>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: to.split(',').map((s) => s.trim()), subject: `New order ${order.ref}`, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[order-alert] send failed:', res.status);
  } catch (e) {
    console.error('[order-alert] send failed:', e instanceof Error ? e.name : 'unknown');
  }
}
