import { PRICE_INR } from '@/config/site';

export function formatINR(n: number): string {
  return '₹' + n.toLocaleString('en-IN');
}

/** "₹1,499" — the all-in price, from config. */
export const PRICE = formatINR(PRICE_INR);

/** Length in Unicode code points (what the spec counts). */
export function cpLen(v: string | undefined | null): number {
  return Array.from(v || '').length;
}

export function cpClamp(v: string, max: number): string {
  const a = Array.from(v);
  return a.length > max ? a.slice(0, max).join('') : v;
}
