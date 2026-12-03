# Boardstory — Heritage Board storefront

Single-product, mobile-first COD storefront for The Heritage Board, built from the approved design
(handoff package: `../boardstory-handoff/HANDOFF.md`, design v18).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

With no `DATABASE_URL`, orders are written to `data/orders.json` (development only, gitignored).

```bash
npm run build && npm start   # production build
npm run typecheck
npm run lint
npm run verify:db            # exercises the Postgres order sink against in-process PGlite
npm run verify:admin         # admin auth, fulfilment rules, audit trail, filters, conversion hooks (PGlite)
```

## Admin dashboard (`/admin`)

Staff-only order management: filter orders, review the engraving, approve or request design changes, verify the PIN,
and move each order through fulfilment. Needs a Postgres `DATABASE_URL`, `ADMIN_SESSION_SECRET` and `ADMIN_USERS`.

```bash
npm run dev:setup            # local only: PGlite DB with sample orders + a dev login (data/dev-admin.txt), fills .env.local
npm run dev                  # http://localhost:3000/admin
```

Add a staff member (prints an `ADMIN_USERS` entry; the password is typed, never passed as an argument):

```bash
npm run admin:hash-password -- priya
```

On Neon, apply the migrations (`npm run db:migrate`) before deploying this version; it adds `order_events` and
`orders.returned_at`.

## Configuration

| What | Where |
|---|---|
| Support WhatsApp/email, price, policy timings, design-confirmation mode, legal placeholders | `src/config/site.ts` (the only place) |
| Order storage | `DATABASE_URL` (Neon Postgres) → Drizzle sink; `pglite:<dir>` → local Postgres (dev only); unset → JSON file sink (dev only, no admin; production refuses to take orders without a DB) |
| Admin sign-in | `ADMIN_SESSION_SECRET`, `ADMIN_USERS` (see “Admin dashboard”) |
| Analytics | `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID` — off unless set **and** the visitor accepts the consent banner |

See `.env.example`. To create the table on Neon: set `DATABASE_URL`, then `npm run db:migrate`
(migration SQL is in `drizzle/`).

## Map

```
src/config/site.ts            single config module (contacts, price, timings, open-decision flags)
src/lib/engraving.ts          engraving types, limits, suggestions, ideas, shared validation
src/lib/engraving-store.ts    Engraving Desk state, persisted to sessionStorage
src/lib/order-validation.ts   customer/address rules shared by checkout + API
src/components/BoardPreview   live preview: CSS cover-fit + matrix3d homography text layer
src/components/home/*         home sections, Desk, ideas, FAQ, final CTA, mobile sticky bar
src/components/checkout/*     checkout form, confirmation
src/components/policy/*       Shipping & returns content + overlay (focus trap, Esc, scroll lock)
src/app/api/orders/route.ts   POST /api/orders — server validation, honeypot, rate limit
src/server/orders/*           OrderSink interface, JSON dev sink, Drizzle/Neon sink, BS-##### refs
src/server/pincode.ts         PincodeChecker (accept-all today; swap for Shiprocket)
src/server/conversions.ts     server-side purchase/delivery events (stubs), fired by admin transitions
src/server/admin/*            staff auth, fulfilment rules, admin repository + service (framework-free, tested)
src/app/admin/*               /admin pages and server actions; src/proxy.ts gates /admin
src/db/schema.ts              orders table (status, design approval, serviceability) + order_events audit trail
src/db/client.ts              Neon (prod) / PGlite (local dev) Drizzle client
```

Decisions and open items: `docs/DECISIONS.md`.
