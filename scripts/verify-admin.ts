/**
 * Verifies the admin dashboard's server side against in-process Postgres (PGlite) with the real
 * Drizzle migrations: staff auth, fulfilment rules, conditional updates, audit trail, filters and
 * the conversion hooks (an unconfirmed COD order never counts as a purchase). Run: npm run verify:admin
 */
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { DrizzleOrderSink } from '../src/server/orders/drizzle-sink';
import { placeOrder } from '../src/server/orders';
import type { NewOrder } from '../src/server/orders/types';
import { AdminOrderRepository } from '../src/server/admin/repository';
import { moveStatus, reviewDesign, saveNote, setServiceability, type ConversionHooks } from '../src/server/admin/service';
import { availableMoves, nextStep } from '../src/server/admin/workflow';
import { createSessionToken, hashPassword, parseUsers, verifyPassword, verifySessionToken } from '../src/server/admin/auth';
import type { ConversionContext } from '../src/server/conversions';

const blank = { line1: '', line2: '', names: '', date: '', rtitle: '', rbody: '' };
const base: Omit<NewOrder, 'engraving'> = {
  customer: { name: 'Test Customer', mobile: '+919000000009' },
  address: { pincode: '411045', city: 'Pune', house: '1', area: 'Road', landmark: '', state: 'MH' },
  amountInr: 0,
  paymentMethod: 'cod',
  spellingConfirmed: true,
  serviceability: 'unverified',
};
const wedding: NewOrder = { ...base, engraving: { ...blank, mode: 'wedding', font: 'elegant', names: 'A & B', date: '2026' } };
const plain: NewOrder = { ...base, spellingConfirmed: false, engraving: { ...blank, mode: 'none', font: 'classic' } };

function auth() {
  const hash = hashPassword('correct horse battery');
  assert.ok(verifyPassword('correct horse battery', hash));
  assert.ok(!verifyPassword('wrong', hash));
  assert.ok(!verifyPassword('correct horse battery', undefined), 'unknown user must fail');

  const { users, invalid } = parseUsers(` Priya:${hash}, bad-entry, raj:nothash `);
  assert.equal(users.get('priya'), hash);
  assert.deepEqual(invalid, ['(unnamed)', 'raj']);

  const secret = 'x'.repeat(40);
  const now = Date.UTC(2026, 11, 3, 10);
  const token = createSessionToken(secret, 'priya', hash, now);
  assert.equal(verifySessionToken(secret, users, token, now + 60_000), 'priya');
  assert.equal(verifySessionToken('y'.repeat(40), users, token, now), null, 'other secret');
  assert.equal(verifySessionToken(secret, users, token, now + 13 * 3600_000), null, 'expired');
  const [p, mac] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url').toString()), u: 'raj' })).toString('base64url');
  assert.equal(verifySessionToken(secret, users, `${forged}.${mac}`, now), null, 'tampered payload');
  assert.equal(verifySessionToken(secret, new Map([['priya', hashPassword('new password!!')]]), token, now), null, 'password change revokes');
  assert.equal(verifySessionToken(secret, new Map(), token, now), null, 'removed user revoked');
  assert.equal(verifySessionToken(secret, users, undefined, now), null);
  assert.equal(verifySessionToken(secret, users, 'garbage', now), null);
}

async function main() {
  auth();

  const db = drizzle(new PGlite());
  await migrate(db, { migrationsFolder: 'drizzle' });
  const sink = new DrizzleOrderSink(db);
  const repo = new AdminOrderRepository(db);
  const fired: { kind: 'confirmed' | 'delivered'; ctx: ConversionContext }[] = [];
  const hooks: ConversionHooks = {
    orderConfirmed: async (ctx) => void fired.push({ kind: 'confirmed', ctx }),
    orderDelivered: async (ctx) => void fired.push({ kind: 'delivered', ctx }),
  };
  const actor = 'priya';

  // --- Happy path: wedding engraving, pending → … → delivered → returned
  const a = await placeOrder(wedding, sink);
  let r = await moveStatus(repo, hooks, { ref: a.ref, to: 'confirmed', actor });
  assert.deepEqual(r, { ok: false, error: 'Approve the design before confirming.' });
  assert.equal(nextStep(await repo.getByRef(a.ref) as never), 'review design · check PIN');
  r = await reviewDesign(repo, { ref: a.ref, decision: 'changes_requested', actor });
  assert.ok(r.ok);
  r = await reviewDesign(repo, { ref: a.ref, decision: 'approved', actor });
  assert.ok(r.ok);
  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'confirmed', actor });
  assert.deepEqual(r, { ok: false, error: 'Mark the PIN serviceable before confirming.' });
  r = await setServiceability(repo, { ref: a.ref, value: 'unverified', actor });
  assert.ok(!r.ok);
  r = await setServiceability(repo, { ref: a.ref, value: 'serviceable', actor });
  assert.ok(r.ok);
  assert.equal(fired.length, 0, 'nothing counts as a purchase before confirmation');

  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'confirmed', actor });
  assert.ok(r.ok, JSON.stringify(r));
  assert.deepEqual(fired, [{ kind: 'confirmed', ctx: { ref: a.ref, valueInr: 1499 } }]);
  let row = (await repo.getByRef(a.ref))!;
  assert.equal(row.status, 'confirmed');
  assert.ok(row.confirmedAt instanceof Date);

  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'confirmed', actor });
  assert.ok(!r.ok, 'cannot confirm twice');
  r = await reviewDesign(repo, { ref: a.ref, decision: 'changes_requested', actor });
  assert.ok(!r.ok, 'design locked after confirmation');
  r = await setServiceability(repo, { ref: a.ref, value: 'unserviceable', actor });
  assert.ok(!r.ok, 'PIN locked after confirmation');
  assert.deepEqual(availableMoves(row).map((m) => m.to), ['engraving', 'cancelled'], 'engraved boards cannot skip engraving');
  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'packed', actor });
  assert.equal(r.ok, false);

  for (const to of ['engraving', 'packed', 'dispatched'] as const) {
    r = await moveStatus(repo, hooks, { ref: a.ref, to, actor });
    assert.ok(r.ok, to);
  }
  row = (await repo.getByRef(a.ref))!;
  assert.ok(row.dispatchedAt && !row.deliveredAt);
  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'cancelled', actor });
  assert.ok(!r.ok, 'dispatched orders are returned, not cancelled');
  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'delivered', actor });
  assert.ok(r.ok);
  assert.deepEqual(fired.at(-1), { kind: 'delivered', ctx: { ref: a.ref, valueInr: 1499 } });
  r = await moveStatus(repo, hooks, { ref: a.ref, to: 'returned', actor });
  assert.ok(r.ok);
  row = (await repo.getByRef(a.ref))!;
  assert.ok(row.deliveredAt && row.returnedAt && row.status === 'returned');
  assert.equal(fired.length, 2);

  const events = await repo.events(row.id);
  assert.deepEqual(
    events.map((e) => `${e.kind}:${e.fromValue}>${e.toValue}`),
    [
      'design:awaiting_approval>changes_requested',
      'design:changes_requested>approved',
      'serviceability:unverified>serviceable',
      'status:pending>confirmed',
      'status:confirmed>engraving',
      'status:engraving>packed',
      'status:packed>dispatched',
      'status:dispatched>delivered',
      'status:delivered>returned',
    ],
  );
  assert.ok(events.every((e) => e.actor === actor && e.at instanceof Date));

  // --- No engraving: skips the engraving step and design review
  const b = await placeOrder(plain, sink);
  assert.ok(!(await reviewDesign(repo, { ref: b.ref, decision: 'approved', actor })).ok);
  await setServiceability(repo, { ref: b.ref, value: 'serviceable', actor });
  assert.ok((await moveStatus(repo, hooks, { ref: b.ref, to: 'confirmed', actor })).ok);
  assert.deepEqual(availableMoves((await repo.getByRef(b.ref))!).map((m) => m.to), ['packed', 'cancelled']);
  assert.ok((await moveStatus(repo, hooks, { ref: b.ref, to: 'packed', actor })).ok);

  // --- Unserviceable PIN → cancel; no purchase event, cancelled_at stamped
  const c = await placeOrder(wedding, sink);
  await setServiceability(repo, { ref: c.ref, value: 'unserviceable', actor });
  await reviewDesign(repo, { ref: c.ref, decision: 'approved', actor });
  assert.deepEqual(await moveStatus(repo, hooks, { ref: c.ref, to: 'confirmed', actor }), { ok: false, error: 'Mark the PIN serviceable before confirming.' });
  const firedBefore = fired.length;
  assert.ok((await moveStatus(repo, hooks, { ref: c.ref, to: 'cancelled', actor })).ok);
  assert.ok((await repo.getByRef(c.ref))!.cancelledAt);
  assert.equal(fired.length, firedBefore);
  assert.ok(!(await moveStatus(repo, hooks, { ref: c.ref, to: 'confirmed', actor })).ok, 'cancelled is final');

  // --- Two staff confirm at the same moment: one wins, purchase fires once
  const d = await placeOrder(wedding, sink);
  await reviewDesign(repo, { ref: d.ref, decision: 'approved', actor });
  await setServiceability(repo, { ref: d.ref, value: 'serviceable', actor });
  const n0 = fired.length;
  const both = await Promise.all([
    moveStatus(repo, hooks, { ref: d.ref, to: 'confirmed', actor: 'priya' }),
    moveStatus(repo, hooks, { ref: d.ref, to: 'confirmed', actor: 'raj' }),
  ]);
  assert.equal(both.filter((x) => x.ok).length, 1, JSON.stringify(both));
  assert.equal(fired.length, n0 + 1);
  // A confirm racing a design change loses too.
  const e = await placeOrder(wedding, sink);
  await reviewDesign(repo, { ref: e.ref, decision: 'approved', actor });
  await setServiceability(repo, { ref: e.ref, value: 'serviceable', actor });
  const race = await Promise.all([
    moveStatus(repo, hooks, { ref: e.ref, to: 'confirmed', actor }),
    reviewDesign(repo, { ref: e.ref, decision: 'changes_requested', actor }),
  ]);
  const er = (await repo.getByRef(e.ref))!;
  assert.equal(race.filter((x) => x.ok).length, 1);
  assert.ok(er.status === 'pending' || er.designStatus === 'approved', 'never confirmed with an unapproved design');

  // --- Notes
  assert.ok((await saveNote(repo, { ref: e.ref, note: '  Customer asked for evening delivery \r\n', actor })).ok);
  assert.equal((await repo.getByRef(e.ref))!.internalNote, 'Customer asked for evening delivery');
  assert.ok(!(await saveNote(repo, { ref: e.ref, note: 'x'.repeat(2001), actor })).ok);
  assert.equal((await repo.events(er.id)).at(-1)!.toValue, null, 'note text is not copied into the audit trail');

  // --- Hook failure never blocks fulfilment
  const f = await placeOrder(plain, sink);
  await setServiceability(repo, { ref: f.ref, value: 'serviceable', actor });
  const origError = console.error;
  console.error = () => {};
  const boom = await moveStatus(repo, { ...hooks, orderConfirmed: async () => { throw new Error('network'); } }, { ref: f.ref, to: 'confirmed', actor });
  console.error = origError;
  assert.ok(boom.ok);

  // --- Filters and counts
  const all = await repo.list({}, 1, 50);
  assert.equal(all.total, 6);
  assert.deepEqual((await repo.list({ status: 'cancelled' }, 1, 50)).rows.map((x) => x.ref), [c.ref]);
  assert.equal((await repo.list({ designStatus: 'not_required' }, 1, 50)).total, 2);
  assert.equal((await repo.list({ serviceability: 'unserviceable' }, 1, 50)).total, 1);
  assert.equal((await repo.list({ ref: d.ref }, 1, 50)).total, 1);
  assert.equal((await repo.list({ from: new Date(Date.now() + 3600_000) }, 1, 50)).total, 0);
  assert.equal((await repo.list({ to: new Date(Date.now() + 3600_000), from: new Date(Date.now() - 3600_000) }, 1, 50)).total, 6);
  const p2 = await repo.list({}, 2, 4);
  assert.equal(p2.rows.length, 2);
  assert.equal(p2.total, 6);
  const counts = await repo.statusCounts();
  assert.equal(counts.returned, 1);
  assert.equal(counts.cancelled, 1);

  console.log(`OK: admin — auth, fulfilment rules, guarded updates, audit trail, filters, conversions (${fired.length} events, none before confirmation)`);
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
