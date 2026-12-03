'use client';

import type { Engraving } from './engraving';

/**
 * The just-submitted order, kept in this tab's sessionStorage so the confirmation page can
 * show the customer their own details without putting personal data in the URL and without
 * exposing a by-ref lookup of someone else's address.
 */
export interface LastOrder {
  ref: string;
  name: string;
  mobile: string; // 10 digits
  address: { house: string; area: string; landmark: string; city: string; state: string; pincode: string };
  engraving: Engraving;
}

const KEY = 'bs:last-order:v1';

export function saveLastOrder(o: LastOrder) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(o));
  } catch {
    /* ignore */
  }
}

export function readLastOrder(ref: string): LastOrder | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(KEY) || 'null') as LastOrder | null;
    return o && o.ref === ref ? o : null;
  } catch {
    return null;
  }
}
