import 'server-only';

/**
 * Minimal per-IP fixed-window limiter, in memory. Good enough for one instance;
 * on serverless with many instances, back it with a shared store (e.g. Upstash/Redis).
 * IPs are held only in memory for the window and never logged.
 */
const WINDOW_MS = 10 * 60 * 1000;
/** Any POST, valid or not. Generous, so a customer fixing typos is never locked out. */
export const MAX_ATTEMPTS = 30;
/** Orders actually placed. */
export const MAX_ORDERS = 5;

const buckets = new Map<string, { n: number; reset: number }>();

function bucket(key: string, now: number) {
  if (buckets.size > 10000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  let b = buckets.get(key);
  if (!b || b.reset < now) {
    b = { n: 0, reset: now + WINDOW_MS };
    buckets.set(key, b);
  }
  return b;
}

/** Count a hit; returns false once `max` is exceeded within the window. */
export function hit(key: string, max: number, now = Date.now()): boolean {
  const b = bucket(key, now);
  b.n += 1;
  return b.n <= max;
}

/** True if another hit would still be allowed (does not count). */
export function allowed(key: string, max: number, now = Date.now()): boolean {
  return bucket(key, now).n < max;
}

export function clientIp(req: Request): string {
  const xf = req.headers.get('x-forwarded-for');
  return (xf ? xf.split(',')[0].trim() : req.headers.get('x-real-ip')) || 'local';
}
