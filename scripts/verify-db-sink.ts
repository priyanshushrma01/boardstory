/**
 * Verifies the Postgres order sink end to end against an in-process Postgres (PGlite),
 * using the real Drizzle migrations. Run: npm run verify:db
 */
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { DrizzleOrderSink } from '../src/server/orders/drizzle-sink';
import { placeOrder } from '../src/server/orders';
import { DuplicateRefError } from '../src/server/orders/types';

async function main() {
  const db = drizzle(new PGlite());
  await migrate(db, { migrationsFolder: 'drizzle' });
  const sink = new DrizzleOrderSink(db);

  const order = await placeOrder(
    {
      engraving: { mode: 'recipe', font: 'classic', line1: '', line2: '', names: '', date: '', rtitle: 'नानी की राजमा', rbody: '१ कप राजमा\n२ सीटी' },
      customer: { name: 'Test Customer', mobile: '+919820012345' },
      address: { pincode: '411045', city: 'Pune', house: '1', area: 'Road', landmark: '', state: 'MH' },
      amountInr: 0,
      paymentMethod: 'cod',
      spellingConfirmed: true,
      serviceability: 'unverified',
    },
    sink,
  );
  const back = await sink.getByRef(order.ref);
  if (!back) throw new Error('order not found');
  if (back.engraving.rtitle !== 'नानी की राजमा' || back.amountInr !== 1499 || back.status !== 'pending' || back.designStatus !== 'awaiting_approval')
    throw new Error('round-trip mismatch: ' + JSON.stringify(back));
  let dup = false;
  try {
    await sink.insert({ ...back });
  } catch (e) {
    dup = e instanceof DuplicateRefError;
  }
  if (!dup) throw new Error('duplicate ref was not rejected');
  const second = await placeOrder({ ...back, engraving: { ...back.engraving, mode: 'none' } }, sink);
  if (second.designStatus !== 'not_required') throw new Error('none-mode design status wrong');
  console.log('OK: postgres sink —', order.ref, 'and', second.ref, 'stored; round-trip, Hindi text, duplicate-ref rejection verified');
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
