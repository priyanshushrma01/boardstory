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
```

## Configuration

| What | Where |
|---|---|
| Support WhatsApp/email, price, policy timings, design-confirmation mode, legal placeholders | `src/config/site.ts` (the only place) |
| Order storage | `DATABASE_URL` (Neon Postgres) → Drizzle sink; unset → JSON file sink (dev only; production refuses to start taking orders without a DB) |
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
src/server/conversions.ts     server-side purchase/delivery events (stub, for the admin flow)
src/db/schema.ts              orders table (status, design approval, serviceability)
```

Decisions and open items: `docs/DECISIONS.md`.
