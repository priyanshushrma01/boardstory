'use client';

import { ANALYTICS, PRICE_INR, analyticsConfigured } from '@/config/site';

/**
 * Conversion events (client side). Fire-and-forget; a no-op unless an analytics ID is
 * configured AND the visitor accepted the consent banner.
 *
 * Never pass personal data: no names, phone numbers, addresses, engraving text or refs.
 *
 * Funnel:
 *   product_view            → GA4 view_item       / Meta ViewContent
 *   personalization_started → GA4 custom          / Meta custom
 *   personalization_completed → GA4 custom        / Meta CustomizeProduct
 *   checkout_initiated      → GA4 begin_checkout  / Meta InitiateCheckout
 *   cod_order_placed        → GA4 custom          / Meta custom  (NOT a purchase — COD is unconfirmed)
 * order_confirmed / order_delivered are server-side, from the admin flow (see src/server/conversions.ts).
 */
export type ClientEvent =
  | 'product_view'
  | 'personalization_started'
  | 'personalization_completed'
  | 'checkout_initiated'
  | 'cod_order_placed';

type Params = { mode?: string; font?: string };

const CONSENT_KEY = 'bs:consent:v1';

export type Consent = 'granted' | 'denied' | null;

export function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(v: 'granted' | 'denied') {
  try {
    window.localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('bs:consent'));
}

const GA4: Record<ClientEvent, string> = {
  product_view: 'view_item',
  personalization_started: 'personalization_started',
  personalization_completed: 'personalization_completed',
  checkout_initiated: 'begin_checkout',
  cod_order_placed: 'cod_order_placed',
};
const META: Record<ClientEvent, { name: string; custom: boolean }> = {
  product_view: { name: 'ViewContent', custom: false },
  personalization_started: { name: 'PersonalizationStarted', custom: true },
  personalization_completed: { name: 'CustomizeProduct', custom: false },
  checkout_initiated: { name: 'InitiateCheckout', custom: false },
  cod_order_placed: { name: 'CODOrderPlaced', custom: true },
};

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

export function track(event: ClientEvent, params: Params = {}) {
  if (typeof window === 'undefined' || !analyticsConfigured || readConsent() !== 'granted') return;
  const w = window as W;
  const value = { currency: 'INR', value: PRICE_INR };
  const safe: Params = { mode: params.mode, font: params.font };
  try {
    if (ANALYTICS.ga4Id && w.gtag) {
      w.gtag('event', GA4[event], {
        ...value,
        ...safe,
        items: [{ item_id: 'heritage-board', item_name: 'The Heritage Board', price: PRICE_INR, quantity: 1 }],
      });
    }
    if (ANALYTICS.metaPixelId && w.fbq) {
      const m = META[event];
      w.fbq(m.custom ? 'trackCustom' : 'track', m.name, { ...value, content_ids: ['heritage-board'], content_type: 'product', ...safe });
    }
  } catch {
    /* analytics must never break the page */
  }
}
