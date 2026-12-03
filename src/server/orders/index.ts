import 'server-only';
import { randomInt } from 'node:crypto';
import { PRICE_INR } from '@/config/site';
import { DrizzleOrderSink } from './drizzle-sink';
import { JsonFileOrderSink } from './json-sink';
import { DuplicateRefError, type NewOrder, type OrderSink, type StoredOrder } from './types';

let sink: OrderSink | null = null;

/**
 * DATABASE_URL set → Neon PostgreSQL (Drizzle). Otherwise, in development only, the JSON file sink.
 * Production without DATABASE_URL fails loudly rather than silently losing orders.
 */
export async function getOrderSink(): Promise<OrderSink> {
  if (sink) return sink;
  if (process.env.DATABASE_URL) {
    const { neon } = await import('@neondatabase/serverless');
    const { drizzle } = await import('drizzle-orm/neon-http');
    sink = new DrizzleOrderSink(drizzle(neon(process.env.DATABASE_URL)));
  } else if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_JSON_ORDER_SINK === '1') {
    sink = new JsonFileOrderSink();
  } else {
    throw new Error('No order destination configured: set DATABASE_URL.');
  }
  return sink;
}

/** BS-##### (10000–99999), generated server-side and unique per sink. */
export function newRef(): string {
  return 'BS-' + randomInt(10000, 100000);
}

export async function placeOrder(order: NewOrder, s?: OrderSink): Promise<StoredOrder> {
  const target = s ?? (await getOrderSink());
  for (let attempt = 0; attempt < 8; attempt++) {
    const stored: StoredOrder = {
      ...order,
      amountInr: PRICE_INR,
      ref: newRef(),
      createdAt: new Date().toISOString(),
      status: 'pending',
      designStatus: order.engraving.mode === 'none' ? 'not_required' : 'awaiting_approval',
    };
    try {
      await target.insert(stored);
      return stored;
    } catch (e) {
      if (e instanceof DuplicateRefError) continue;
      throw e;
    }
  }
  throw new Error('Could not allocate a unique order reference.');
}
