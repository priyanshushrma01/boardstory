import { eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { orders, type OrderRow } from '@/db/schema';
import { DuplicateRefError, type OrderSink, type StoredOrder } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPgDb = PgDatabase<PgQueryResultHKT, any>;

function isUniqueViolation(e: unknown): boolean {
  for (let cur: unknown = e, i = 0; cur && i < 4; i++) {
    if ((cur as { code?: string }).code === '23505') return true;
    cur = (cur as { cause?: unknown }).cause;
  }
  return false;
}

/** Production sink: Neon PostgreSQL via Drizzle. Accepts any Drizzle pg database (tests use PGlite). */
export class DrizzleOrderSink implements OrderSink {
  readonly name = 'postgres';
  constructor(private db: AnyPgDb) {}

  async insert(o: StoredOrder): Promise<void> {
    const { line1, line2, names, date, rtitle, rbody } = o.engraving;
    try {
      await this.db.insert(orders).values({
        ref: o.ref,
        createdAt: new Date(o.createdAt),
        customerName: o.customer.name,
        customerMobile: o.customer.mobile,
        addressHouse: o.address.house,
        addressArea: o.address.area,
        addressLandmark: o.address.landmark,
        addressCity: o.address.city,
        addressState: o.address.state,
        addressPincode: o.address.pincode,
        engravingMode: o.engraving.mode,
        engravingFont: o.engraving.font,
        engraving: { line1, line2, names, date, rtitle, rbody },
        spellingConfirmed: o.spellingConfirmed,
        amountInr: o.amountInr,
        paymentMethod: o.paymentMethod,
        status: o.status,
        designStatus: o.designStatus,
        serviceability: o.serviceability,
      });
    } catch (e) {
      if (isUniqueViolation(e)) throw new DuplicateRefError();
      throw e;
    }
  }

  async getByRef(ref: string): Promise<StoredOrder | null> {
    const rows: OrderRow[] = await this.db.select().from(orders).where(eq(orders.ref, ref)).limit(1);
    const r = rows[0];
    if (!r) return null;
    return {
      ref: r.ref,
      createdAt: r.createdAt.toISOString(),
      status: r.status,
      designStatus: r.designStatus,
      serviceability: r.serviceability,
      engraving: { mode: r.engravingMode, font: r.engravingFont, ...r.engraving },
      customer: { name: r.customerName, mobile: r.customerMobile },
      address: {
        pincode: r.addressPincode,
        city: r.addressCity,
        house: r.addressHouse,
        area: r.addressArea,
        landmark: r.addressLandmark,
        state: r.addressState,
      },
      amountInr: r.amountInr,
      paymentMethod: 'cod',
      spellingConfirmed: r.spellingConfirmed,
    };
  }
}
