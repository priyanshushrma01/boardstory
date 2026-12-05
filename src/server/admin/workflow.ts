import type { DesignStatus, FulfillmentStatus, Serviceability } from '@/server/orders/types';

/**
 * Fulfilment rules for the admin dashboard. Pure functions, shared by the server actions
 * (which enforce them) and the order page (which only offers what is allowed).
 *
 *   pending → confirmed → engraving → packed → dispatched → delivered
 *   pending / confirmed / engraving / packed → cancelled
 *   dispatched (refused / RTO) / delivered → returned
 *
 * An order can only be confirmed once its design is approved (or needs none) and its PIN
 * has been verified serviceable. Confirmation is what counts as a purchase.
 */

export const STATUSES: FulfillmentStatus[] = [
  'pending',
  'confirmed',
  'engraving',
  'packed',
  'dispatched',
  'delivered',
  'cancelled',
  'returned',
];
/** Max internal note length, in code points. */
export const NOTE_MAX = 2000;

export const DESIGN_STATUSES: DesignStatus[] = ['awaiting_approval', 'approved', 'changes_requested', 'not_required'];
export const SERVICEABILITIES: Serviceability[] = ['unverified', 'serviceable', 'unserviceable'];

export const STATUS_LABEL: Record<FulfillmentStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  engraving: 'Engraving',
  packed: 'Packed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};
export const DESIGN_LABEL: Record<DesignStatus, string> = {
  awaiting_approval: 'Awaiting approval',
  approved: 'Approved',
  changes_requested: 'Changes requested',
  not_required: 'No engraving',
};
export const SERVICEABILITY_LABEL: Record<Serviceability, string> = {
  unverified: 'PIN unverified',
  serviceable: 'PIN serviceable',
  unserviceable: 'PIN unserviceable',
};

/** Button text for moving an order into each status. */
export const MOVE_LABEL: Record<FulfillmentStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirm order',
  engraving: 'Start engraving',
  packed: 'Mark packed',
  dispatched: 'Mark dispatched',
  delivered: 'Mark delivered',
  cancelled: 'Cancel order',
  returned: 'Mark returned',
};

const NEXT: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['engraving', 'packed', 'cancelled'],
  engraving: ['packed', 'cancelled'],
  packed: ['dispatched', 'cancelled'],
  dispatched: ['delivered', 'returned'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

/** Which timestamp column a move into `to` stamps, if any. */
export const STAMP: Partial<Record<FulfillmentStatus, 'confirmedAt' | 'dispatchedAt' | 'deliveredAt' | 'cancelledAt' | 'returnedAt'>> = {
  confirmed: 'confirmedAt',
  dispatched: 'dispatchedAt',
  delivered: 'deliveredAt',
  cancelled: 'cancelledAt',
  returned: 'returnedAt',
};

export interface OrderState {
  status: FulfillmentStatus;
  designStatus: DesignStatus;
  serviceability: Serviceability;
}

export const designReady = (o: Pick<OrderState, 'designStatus'>) =>
  o.designStatus === 'approved' || o.designStatus === 'not_required';

/** null if the move is allowed, else the reason it is not (shown to staff). */
export function moveBlocker(o: OrderState, to: FulfillmentStatus): string | null {
  if (!NEXT[o.status].includes(to)) return `A ${STATUS_LABEL[o.status].toLowerCase()} order can’t be moved to ${STATUS_LABEL[to].toLowerCase()}.`;
  if (to === 'confirmed') {
    if (!designReady(o)) return 'Approve the design before confirming.';
    if (o.serviceability !== 'serviceable') return 'Mark the PIN serviceable before confirming.';
  }
  if (o.status === 'confirmed' && to === 'packed' && o.designStatus !== 'not_required')
    return 'Engrave the board before packing it.';
  return null;
}

/** Moves to offer on the order page, in display order (forward moves first). */
export function availableMoves(o: OrderState): { to: FulfillmentStatus; blocker: string | null }[] {
  return NEXT[o.status]
    .filter((to) => !(o.status === 'confirmed' && to === 'packed' && o.designStatus !== 'not_required'))
    .filter((to) => !(o.status === 'confirmed' && to === 'engraving' && o.designStatus === 'not_required'))
    .map((to) => ({ to, blocker: moveBlocker(o, to) }));
}

/** Design review and PIN checks happen before confirmation only. */
export const canReviewDesign = (o: OrderState) => o.status === 'pending' && o.designStatus !== 'not_required';
export const canSetServiceability = (o: OrderState) => o.status === 'pending';

export type DesignDecision = 'approved' | 'changes_requested';
export function designBlocker(o: OrderState, to: DesignDecision): string | null {
  if (!canReviewDesign(o)) return 'The design can only be reviewed on a pending order with an engraving.';
  if (o.designStatus === to) return `The design is already ${DESIGN_LABEL[to].toLowerCase()}.`;
  return null;
}

export function serviceabilityBlocker(o: OrderState, to: Serviceability): string | null {
  if (!canSetServiceability(o)) return 'Serviceability can only be changed before the order is confirmed.';
  if (to === 'unverified') return 'Choose serviceable or unserviceable.';
  if (o.serviceability === to) return `The PIN is already marked ${to}.`;
  return null;
}

/** "What should the team do next?" — shown in the list and on the order page. */
export function nextStep(o: OrderState): string {
  switch (o.status) {
    case 'pending': {
      const todo: string[] = [];
      if (o.designStatus === 'awaiting_approval') todo.push('review design');
      if (o.designStatus === 'changes_requested') todo.push('waiting on customer’s changes');
      if (o.serviceability === 'unverified') todo.push('check PIN');
      if (o.serviceability === 'unserviceable') return 'PIN unserviceable: contact customer or cancel';
      return todo.length ? todo.join(' · ') : 'ready to confirm';
    }
    case 'confirmed':
      return o.designStatus === 'not_required' ? 'pack' : 'engrave';
    case 'engraving':
      return 'pack';
    case 'packed':
      return 'dispatch';
    case 'dispatched':
      return 'awaiting delivery';
    default:
      return '—';
  }
}
