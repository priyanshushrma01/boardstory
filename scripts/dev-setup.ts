/**
 * Local development only: a PGlite database with sample orders, plus a dev admin account, so the
 * storefront and /admin run end to end without Neon. Run with the dev server stopped:
 *   npm run dev:setup
 * Writes (all gitignored): data/pglite/ (database), data/dev-admin.txt (dev login), and fills
 * DATABASE_URL / ADMIN_SESSION_SECRET / ADMIN_USERS in .env.local if they are not already set.
 * Sample customers are fictional.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { count, eq } from 'drizzle-orm';
import { orders } from '../src/db/schema';
import { DrizzleOrderSink } from '../src/server/orders/drizzle-sink';
import { placeOrder } from '../src/server/orders';
import { HINDI } from '../src/lib/engraving';
import { hashPassword } from '../src/server/admin/auth';
import type { NewOrder } from '../src/server/orders/types';

const DIR = 'data/pglite';
const blank = { line1: '', line2: '', names: '', date: '', rtitle: '', rbody: '' };

const SAMPLES: NewOrder[] = [
  { engraving: { ...blank, mode: 'wedding', font: 'elegant', names: 'Meera & Aarav', date: '14 · 02 · 2026' }, customer: { name: 'Sample Customer One', mobile: '+919000000001' }, address: { pincode: '560034', city: 'Bengaluru', house: 'Flat 12, Test Residency', area: 'Koramangala 4th Block', landmark: 'Near the park', state: 'Karnataka' }, amountInr: 0, paymentMethod: 'cod', spellingConfirmed: true, serviceability: 'unverified' },
  { engraving: { ...blank, mode: 'recipe', font: 'classic', rtitle: 'नानी की राजमा', rbody: HINDI }, customer: { name: 'Sample Customer Two', mobile: '+919000000002' }, address: { pincode: '411045', city: 'Pune', house: '7 Sample Villa', area: 'Baner Road', landmark: '', state: 'Maharashtra' }, amountInr: 0, paymentMethod: 'cod', spellingConfirmed: true, serviceability: 'unverified' },
  { engraving: { ...blank, mode: 'message', font: 'modern', line1: 'The Menons', line2: 'Home, at last · 2026' }, customer: { name: 'Sample Customer Three', mobile: '+919000000003' }, address: { pincode: '682020', city: 'Kochi', house: '3B Demo Apartments', area: 'Kadavanthra', landmark: 'Opp. test school', state: 'Kerala' }, amountInr: 0, paymentMethod: 'cod', spellingConfirmed: true, serviceability: 'unverified' },
  { engraving: { ...blank, mode: 'none', font: 'classic' }, customer: { name: 'Sample Customer Four', mobile: '+919000000004' }, address: { pincode: '110017', city: 'New Delhi', house: 'B-21 Example Enclave', area: 'Malviya Nagar', landmark: '', state: 'Delhi' }, amountInr: 0, paymentMethod: 'cod', spellingConfirmed: false, serviceability: 'unverified' },
  { engraving: { ...blank, mode: 'wedding', font: 'classic', names: 'Ritu & Sanjay', date: 'Since 2001' }, customer: { name: 'Sample Customer Five', mobile: '+919000000005' }, address: { pincode: '400050', city: 'Mumbai', house: '901 Placeholder Towers', area: 'Bandra West', landmark: 'Near the station', state: 'Maharashtra' }, amountInr: 0, paymentMethod: 'cod', spellingConfirmed: true, serviceability: 'unverified' },
];

function setEnvLocal(vars: Record<string, string>) {
  const file = '.env.local';
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const has = (k: string) => new RegExp(`^${k}=.+`, 'm').test(text);
  const add = Object.entries(vars).filter(([k]) => !has(k) && !process.env[k]);
  if (!add.length) return [];
  // Drop empty placeholders (e.g. "DATABASE_URL=") for the keys being filled in.
  const kept = text.split('\n').filter((l) => !add.some(([k]) => l === `${k}=`));
  writeFileSync(file, [...kept.filter((l, i, a) => l || i < a.length - 1), ...add.map(([k, v]) => `${k}=${v}`), ''].join('\n'));
  return add.map(([k]) => k);
}

async function main() {
  mkdirSync('data', { recursive: true });
  const db = drizzle(new PGlite(DIR));
  await migrate(db, { migrationsFolder: 'drizzle' });
  const [{ n }] = await db.select({ n: count() }).from(orders);
  if (Number(n) === 0) {
    const sink = new DrizzleOrderSink(db);
    const placed = [];
    for (const o of SAMPLES) placed.push(await placeOrder(o, sink));
    // Spread them over the last few days so the date filter has something to do.
    for (let i = 0; i < placed.length; i++) {
      await db.update(orders).set({ createdAt: new Date(Date.now() - i * 26 * 3600 * 1000) }).where(eq(orders.ref, placed[i].ref));
    }
    console.log(`Seeded ${placed.length} sample orders into ${DIR}.`);
  } else {
    console.log(`${DIR} already has ${n} orders; not seeding.`);
  }

  let login = existsSync('data/dev-admin.txt') ? readFileSync('data/dev-admin.txt', 'utf8') : '';
  const password = randomBytes(12).toString('base64url');
  const added = setEnvLocal({
    DATABASE_URL: `pglite:./${DIR}`,
    ADMIN_SESSION_SECRET: randomBytes(32).toString('base64url'),
    ADMIN_USERS: `dev:${hashPassword(password)}`,
  });
  if (added.includes('ADMIN_USERS')) {
    login = `username: dev\npassword: ${password}\n`;
    writeFileSync('data/dev-admin.txt', login, { mode: 0o600 });
  }
  if (added.length) console.log('Added to .env.local:', added.join(', '));
  console.log(login ? 'Dev admin login is in data/dev-admin.txt.' : 'ADMIN_USERS was already set; use your own login.');
  console.log('Now: npm run dev → http://localhost:3000/admin');
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
