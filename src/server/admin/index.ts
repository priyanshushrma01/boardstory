import 'server-only';
import { getDb } from '@/db/client';
import { AdminOrderRepository } from './repository';

/** The admin repository, or null when no Postgres database is configured (the JSON dev sink has no admin). */
export async function adminRepo(): Promise<AdminOrderRepository | null> {
  const db = await getDb();
  return db ? new AdminOrderRepository(db) : null;
}

/** BS-##### only; anything else is rejected before touching the database. */
export function parseRef(v: unknown): string | null {
  const s = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return /^BS-\d{5}$/.test(s) ? s : null;
}
