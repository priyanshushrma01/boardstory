import type { OrderRow } from '@/db/schema';
import type { ConversionContext } from '@/server/conversions';
import type { FulfillmentStatus, Serviceability } from '@/server/orders/types';
import type { AdminOrderRepository } from './repository';
import {
  STAMP,
  STATUS_LABEL,
  DESIGN_LABEL,
  designBlocker,
  moveBlocker,
  serviceabilityBlocker,
  NOTE_MAX,
  type DesignDecision,
} from './workflow';

/**
 * Order changes made from the admin dashboard. Framework-free so it can be tested against PGlite;
 * the server actions in `src/app/admin/actions.ts` add auth and call these.
 */

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

/** Server-side conversion events, injected so tests can observe them (`src/server/conversions.ts` in the app). */
export interface ConversionHooks {
  orderConfirmed(ctx: ConversionContext): Promise<void>;
  orderDelivered(ctx: ConversionContext): Promise<void>;
}

const NOT_FOUND: ActionResult = { ok: false, error: 'Order not found.' };
const STALE: ActionResult = { ok: false, error: 'This order changed while you were looking at it. Reload and try again.' };


export async function moveStatus(
  repo: AdminOrderRepository,
  hooks: ConversionHooks,
  input: { ref: string; to: FulfillmentStatus; actor: string },
): Promise<ActionResult> {
  const o = await repo.getByRef(input.ref);
  if (!o) return NOT_FOUND;
  const blocker = moveBlocker(o, input.to);
  if (blocker) return { ok: false, error: blocker };

  const stamp = STAMP[input.to];
  const updated = await repo.update(
    o.id,
    // Guard on everything the decision depended on, so a confirm can't race a design or PIN change.
    { status: o.status, designStatus: o.designStatus, serviceability: o.serviceability },
    { status: input.to, ...(stamp ? { [stamp]: new Date() } : {}) },
    { actor: input.actor, kind: 'status', fromValue: o.status, toValue: input.to },
  );
  if (!updated) return STALE;

  // Only a confirmed COD order counts as a purchase; fire once, on the transition that won.
  if (input.to === 'confirmed') await fire(hooks.orderConfirmed, updated);
  if (input.to === 'delivered') await fire(hooks.orderDelivered, updated);
  return { ok: true, message: `${updated.ref} is now ${STATUS_LABEL[input.to].toLowerCase()}.` };
}

export async function reviewDesign(
  repo: AdminOrderRepository,
  input: { ref: string; decision: DesignDecision; actor: string },
): Promise<ActionResult> {
  const o = await repo.getByRef(input.ref);
  if (!o) return NOT_FOUND;
  const blocker = designBlocker(o, input.decision);
  if (blocker) return { ok: false, error: blocker };
  const updated = await repo.update(
    o.id,
    { status: o.status, designStatus: o.designStatus },
    { designStatus: input.decision },
    { actor: input.actor, kind: 'design', fromValue: o.designStatus, toValue: input.decision },
  );
  if (!updated) return STALE;
  return { ok: true, message: `Design ${DESIGN_LABEL[input.decision].toLowerCase()}.` };
}

export async function setServiceability(
  repo: AdminOrderRepository,
  input: { ref: string; value: Serviceability; actor: string },
): Promise<ActionResult> {
  const o = await repo.getByRef(input.ref);
  if (!o) return NOT_FOUND;
  const blocker = serviceabilityBlocker(o, input.value);
  if (blocker) return { ok: false, error: blocker };
  const updated = await repo.update(
    o.id,
    { status: o.status, serviceability: o.serviceability },
    { serviceability: input.value },
    { actor: input.actor, kind: 'serviceability', fromValue: o.serviceability, toValue: input.value },
  );
  if (!updated) return STALE;
  return { ok: true, message: `PIN ${updated.addressPincode} marked ${input.value}.` };
}

export async function saveNote(
  repo: AdminOrderRepository,
  input: { ref: string; note: string; actor: string },
): Promise<ActionResult> {
  const note = input.note.replace(/\r\n?/g, '\n').trim();
  if (Array.from(note).length > NOTE_MAX) return { ok: false, error: `Keep the note under ${NOTE_MAX} characters.` };
  const o = await repo.getByRef(input.ref);
  if (!o) return NOT_FOUND;
  if ((o.internalNote ?? '') === note) return { ok: true, message: 'Note unchanged.' };
  const updated = await repo.update(
    o.id,
    { status: o.status },
    { internalNote: note || null },
    // The note text itself stays on the order; the audit trail only records that it changed.
    { actor: input.actor, kind: 'note', fromValue: null, toValue: null },
  );
  if (!updated) return STALE;
  return { ok: true, message: 'Note saved.' };
}

async function fire(fn: (ctx: ConversionContext) => Promise<void>, o: OrderRow) {
  try {
    await fn({ ref: o.ref, valueInr: o.amountInr });
  } catch (e) {
    // A failed analytics call must never undo or block fulfilment. Log the type only.
    console.error('[admin] conversion event failed:', e instanceof Error ? e.name : 'unknown');
  }
}
