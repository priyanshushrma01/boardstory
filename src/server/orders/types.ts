import type { Engraving } from '@/lib/engraving';

export type FulfillmentStatus =
  | 'pending' // placed, not yet confirmed by the team
  | 'confirmed' // design + serviceability confirmed; counts as a purchase
  | 'engraving'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type DesignStatus = 'awaiting_approval' | 'approved' | 'changes_requested' | 'not_required';
export type Serviceability = 'unverified' | 'serviceable' | 'unserviceable';

export interface NewOrder {
  engraving: Engraving;
  customer: { name: string; /** +91XXXXXXXXXX */ mobile: string };
  address: { pincode: string; city: string; house: string; area: string; landmark: string; state: string };
  amountInr: number;
  paymentMethod: 'cod';
  spellingConfirmed: boolean;
  serviceability: Serviceability;
}

export interface StoredOrder extends NewOrder {
  ref: string;
  createdAt: string;
  status: FulfillmentStatus;
  designStatus: DesignStatus;
}

export class DuplicateRefError extends Error {
  constructor() {
    super('duplicate order ref');
  }
}

/**
 * Where orders go (HANDOFF §8 / §12.2). Swap the implementation, not the callers.
 *  - JsonFileOrderSink: development only (writes data/orders.json).
 *  - DrizzleOrderSink:  Neon PostgreSQL via Drizzle ORM (production).
 */
export interface OrderSink {
  readonly name: string;
  /** Persist the order. Must throw DuplicateRefError if `order.ref` already exists. */
  insert(order: StoredOrder): Promise<void>;
  getByRef(ref: string): Promise<StoredOrder | null>;
}
