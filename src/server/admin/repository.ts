import { and, asc, count, desc, eq, gte, lt, type SQL } from 'drizzle-orm';
import type { AnyPgDb } from '@/db/client';
import { orderEvents, orders, type OrderEventRow, type OrderRow } from '@/db/schema';
import type { DesignStatus, FulfillmentStatus, Serviceability } from '@/server/orders/types';

export interface OrderFilters {
  status?: FulfillmentStatus;
  designStatus?: DesignStatus;
  serviceability?: Serviceability;
  /** inclusive lower bound on created_at */
  from?: Date;
  /** exclusive upper bound on created_at */
  to?: Date;
  ref?: string;
}

export type OrderSummary = Pick<
  OrderRow,
  | 'id'
  | 'ref'
  | 'createdAt'
  | 'customerName'
  | 'addressCity'
  | 'addressPincode'
  | 'engravingMode'
  | 'status'
  | 'designStatus'
  | 'serviceability'
  | 'amountInr'
>;

export type OrderEventKind = OrderEventRow['kind'];

/** What a conditional update must still find true, so two staff acting at once can't double-apply. */
export interface Guard {
  status: FulfillmentStatus;
  designStatus?: DesignStatus;
  serviceability?: Serviceability;
}

export type OrderPatch = Partial<
  Pick<
    OrderRow,
    | 'status'
    | 'designStatus'
    | 'serviceability'
    | 'confirmedAt'
    | 'dispatchedAt'
    | 'deliveredAt'
    | 'cancelledAt'
    | 'returnedAt'
    | 'internalNote'
  >
>;

export interface NewEvent {
  actor: string;
  kind: OrderEventKind;
  fromValue: string | null;
  toValue: string | null;
}

/** Admin reads and writes on the orders table (Neon in production, PGlite in tests and local dev). */
export class AdminOrderRepository {
  constructor(private db: AnyPgDb) {}

  private where(f: OrderFilters): SQL | undefined {
    const c: SQL[] = [];
    if (f.status) c.push(eq(orders.status, f.status));
    if (f.designStatus) c.push(eq(orders.designStatus, f.designStatus));
    if (f.serviceability) c.push(eq(orders.serviceability, f.serviceability));
    if (f.from) c.push(gte(orders.createdAt, f.from));
    if (f.to) c.push(lt(orders.createdAt, f.to));
    if (f.ref) c.push(eq(orders.ref, f.ref));
    return c.length ? and(...c) : undefined;
  }

  async list(f: OrderFilters, page: number, pageSize: number): Promise<{ rows: OrderSummary[]; total: number }> {
    const where = this.where(f);
    const [rows, totals] = await Promise.all([
      this.db
        .select({
          id: orders.id,
          ref: orders.ref,
          createdAt: orders.createdAt,
          customerName: orders.customerName,
          addressCity: orders.addressCity,
          addressPincode: orders.addressPincode,
          engravingMode: orders.engravingMode,
          status: orders.status,
          designStatus: orders.designStatus,
          serviceability: orders.serviceability,
          amountInr: orders.amountInr,
        })
        .from(orders)
        .where(where)
        .orderBy(desc(orders.createdAt), desc(orders.ref))
        .limit(pageSize)
        .offset(Math.max(0, page - 1) * pageSize),
      this.db.select({ n: count() }).from(orders).where(where),
    ]);
    return { rows, total: Number(totals[0]?.n ?? 0) };
  }

  /** Order counts per fulfilment status, for the filter tabs. */
  async statusCounts(): Promise<Partial<Record<FulfillmentStatus, number>>> {
    const rows = await this.db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status);
    return Object.fromEntries(rows.map((r) => [r.status, Number(r.n)]));
  }

  async getByRef(ref: string): Promise<OrderRow | null> {
    const rows = await this.db.select().from(orders).where(eq(orders.ref, ref)).limit(1);
    return rows[0] ?? null;
  }

  async events(orderId: string): Promise<OrderEventRow[]> {
    return this.db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(asc(orderEvents.at), asc(orderEvents.id));
  }

  /**
   * Apply `patch` only if the order still matches `guard`, then record the event.
   * Returns the updated row, or null if someone else changed the order first.
   */
  async update(id: string, guard: Guard, patch: OrderPatch, event: NewEvent): Promise<OrderRow | null> {
    const c: SQL[] = [eq(orders.id, id), eq(orders.status, guard.status)];
    if (guard.designStatus) c.push(eq(orders.designStatus, guard.designStatus));
    if (guard.serviceability) c.push(eq(orders.serviceability, guard.serviceability));
    const rows = await this.db
      .update(orders)
      .set({ ...patch, updatedAt: new Date() })
      .where(and(...c))
      .returning();
    const row = rows[0];
    if (!row) return null;
    await this.db.insert(orderEvents).values({ orderId: id, ...event });
    return row;
  }
}
