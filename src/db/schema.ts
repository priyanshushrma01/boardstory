import { boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const fulfillmentStatus = pgEnum('fulfillment_status', [
  'pending',
  'confirmed',
  'engraving',
  'packed',
  'dispatched',
  'delivered',
  'cancelled',
  'returned',
]);

export const designStatus = pgEnum('design_status', ['awaiting_approval', 'approved', 'changes_requested', 'not_required']);

export const serviceability = pgEnum('serviceability', ['unverified', 'serviceable', 'unserviceable']);

export const engravingMode = pgEnum('engraving_mode', ['message', 'wedding', 'recipe', 'none']);
export const engravingFont = pgEnum('engraving_font', ['classic', 'modern', 'elegant']);

/** One row per COD order. The admin dashboard (`/admin`) reads and updates this table. */
export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ref: text('ref').notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),

    // Customer + shipping address
    customerName: text('customer_name').notNull(),
    customerMobile: text('customer_mobile').notNull(), // +91XXXXXXXXXX
    addressHouse: text('address_house').notNull(),
    addressArea: text('address_area').notNull(),
    addressLandmark: text('address_landmark').notNull().default(''),
    addressCity: text('address_city').notNull(),
    addressState: text('address_state').notNull(),
    addressPincode: text('address_pincode').notNull(),

    // Personalisation, exactly as the customer approved it
    engravingMode: engravingMode('engraving_mode').notNull(),
    engravingFont: engravingFont('engraving_font').notNull(),
    engraving: jsonb('engraving')
      .$type<{ line1: string; line2: string; names: string; date: string; rtitle: string; rbody: string }>()
      .notNull(),
    spellingConfirmed: boolean('spelling_confirmed').notNull(),

    // Money (COD only)
    amountInr: integer('amount_inr').notNull(),
    paymentMethod: text('payment_method').notNull().default('cod'),

    // Fulfilment
    status: fulfillmentStatus('status').notNull().default('pending'),
    designStatus: designStatus('design_status').notNull().default('awaiting_approval'),
    serviceability: serviceability('serviceability').notNull().default('unverified'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    dispatchedAt: timestamp('dispatched_at', { withTimezone: true }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    returnedAt: timestamp('returned_at', { withTimezone: true }),
    internalNote: text('internal_note'),
  },
  (t) => [index('orders_status_created_idx').on(t.status, t.createdAt), index('orders_created_idx').on(t.createdAt)],
);

export type OrderRow = typeof orders.$inferSelect;
export type NewOrderRow = typeof orders.$inferInsert;

export const orderEventKind = pgEnum('order_event_kind', ['status', 'design', 'serviceability', 'note']);

/**
 * Audit trail for the admin dashboard: one row per change a staff member makes to an order
 * (who, when, what changed from → to). Values are enum strings only; never customer data.
 */
export const orderEvents = pgTable(
  'order_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    actor: text('actor').notNull(),
    kind: orderEventKind('kind').notNull(),
    fromValue: text('from_value'),
    toValue: text('to_value'),
  },
  (t) => [index('order_events_order_idx').on(t.orderId, t.at)],
);

export type OrderEventRow = typeof orderEvents.$inferSelect;
