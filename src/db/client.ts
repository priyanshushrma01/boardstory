import 'server-only';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyPgDb = PgDatabase<PgQueryResultHKT, any>;

const g = globalThis as unknown as { __bsDb?: Promise<AnyPgDb | null> };

/**
 * The orders database, or null when none is configured.
 *  - `DATABASE_URL=postgres://…` → Neon PostgreSQL over HTTP (production).
 *  - `DATABASE_URL=pglite:<dir>` → in-process PGlite with the migrations applied (local development only).
 * Cached on globalThis so dev hot reloads never open the PGlite directory twice.
 */
export function getDb(): Promise<AnyPgDb | null> {
  g.__bsDb ??= connect().catch((e) => {
    g.__bsDb = undefined; // don't cache a failed connection
    throw e;
  });
  return g.__bsDb;
}

async function connect(): Promise<AnyPgDb | null> {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (url.startsWith('pglite:')) {
    if (process.env.NODE_ENV === 'production') throw new Error('pglite: DATABASE_URL is for local development only.');
    const { PGlite } = await import('@electric-sql/pglite');
    const { drizzle } = await import('drizzle-orm/pglite');
    const { migrate } = await import('drizzle-orm/pglite/migrator');
    const db = drizzle(new PGlite(url.slice('pglite:'.length) || undefined));
    await migrate(db, { migrationsFolder: 'drizzle' });
    return db;
  }
  const { neon } = await import('@neondatabase/serverless');
  const { drizzle } = await import('drizzle-orm/neon-http');
  return drizzle(neon(url));
}
