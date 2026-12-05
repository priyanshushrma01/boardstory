/**
 * Single source of truth for support contacts, price, policy timings and
 * business details. Components must read from here — never hard-code these.
 *
 * SUPPORT contacts are temporary (supplied by Boardstory) and must stay configurable.
 */

export const SUPPORT = {
  /** wa.me number, digits only */
  whatsapp: '918588071319',
  /** Rendered with non-breaking spaces so it never wraps mid-number */
  whatsappLabel: '+91 85880 71319',
  email: 'contact@boardstory.in',
} as const;

export const waHref = `https://wa.me/${SUPPORT.whatsapp}`;
export const mailHref = `mailto:${SUPPORT.email}`;

export const PRICE_INR = 1499;

export const POLICY = {
  dispatch: '24–48 hours',
  delivery: '3–5 working days',
  reportWithinDays: 7,
} as const;

/**
 * OPEN DECISION (HANDOFF §12.1) — what "design confirmation" means.
 *  - 'undecided': ship the approved copy ("…of design confirmation").
 *  - 'checkout':  the spelling checkbox at checkout is the confirmation → "…of your order".
 *  - 'whatsapp':  the team confirms each design on WhatsApp → confirmation page says to expect it.
 */
export type DesignConfirmationMode = 'undecided' | 'checkout' | 'whatsapp';
export const DESIGN_CONFIRMATION = 'undecided' as DesignConfirmationMode;

/** Phrases that depend on DESIGN_CONFIRMATION. */
export const DISPATCH_FROM = DESIGN_CONFIRMATION === 'checkout' ? 'your order' : 'design confirmation';
export const DELIVERY_FROM = DESIGN_CONFIRMATION === 'checkout' ? 'your order' : 'design approval';

/**
 * Business details for the legal pages. Boardstory is run by an individual (no company yet).
 * Leave gstin empty until registered; the Terms page hides the line while it is empty.
 */
export const BUSINESS = {
  brand: 'Boardstory',
  legalName: 'Priyanshu Sharma',
  registeredAddress: 'D Block, Fateh Nagar, New Delhi',
  gstin: '',
  grievanceOfficer: {
    name: 'Priyanshu Sharma',
    email: SUPPORT.email,
    phoneLabel: SUPPORT.whatsappLabel,
  },
  jurisdictionCity: 'New Delhi',
  legalLastUpdated: '5 December 2026',
  orderRetention: 'up to 2 years after delivery',
} as { brand: string; legalName: string; registeredAddress: string; gstin: string; grievanceOfficer: { name: string; email: string; phoneLabel: string }; jurisdictionCity: string; legalLastUpdated: string; orderRetention: string };

/**
 * Analytics (HANDOFF §12.5). Disabled unless an ID is set AND the visitor
 * opts in through the consent banner (decline by default). Never send PII.
 */
export const ANALYTICS = {
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || '',
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
};
export const analyticsConfigured = Boolean(ANALYTICS.ga4Id || ANALYTICS.metaPixelId);
