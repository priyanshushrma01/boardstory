import 'server-only';

/**
 * Server-side conversion events, for the admin flow that is still to be built.
 *
 * A COD order only counts as a purchase once Boardstory confirms it (design approved and
 * PIN serviceable). Call these from the admin dashboard when an order's status changes:
 *   - orderConfirmed → GA4 Measurement Protocol `purchase` + Meta Conversions API `Purchase`
 *   - orderDelivered → custom `order_delivered` event
 * Payloads must not contain PII (no name, mobile, address or engraving text); the order
 * ref may be used as transaction_id. Until analytics is configured these are no-ops.
 */
export interface ConversionContext {
  ref: string;
  valueInr: number;
}

export async function orderConfirmed(ctx: ConversionContext): Promise<void> {
  void ctx; // TODO(analytics): send once GA4/Meta server credentials exist and consent rules are agreed.
}

export async function orderDelivered(ctx: ConversionContext): Promise<void> {
  void ctx; // TODO(analytics): as above.
}
