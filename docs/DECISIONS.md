# Decisions and open items

## Stack (HANDOFF §2)

- Next.js 16 (App Router, Turbopack, Cache Components on) + TypeScript, plain CSS with the §3 tokens in `src/app/globals.css`.
- Fonts via `next/font/google`, self-hosted. Fraunces, Figtree, Cormorant Garamond and Pinyon Script are preloaded (first viewport);
  Jost, Tiro Devanagari Hindi, Mukta and Kalam load on demand. Engraving fonts have no metric-adjusted fallback face so the
  Devanagari fallback in each `font-family` list applies per glyph.
- Desktop and mobile copy differ in places in the approved design; both strings are rendered and switched in CSS at 760px
  (`.only-d` / `.only-m`), so there is no layout shift or hydration flash.

## BoardPreview (HANDOFF §6)

- The photo cover-fit uses the exact §6 formulas, but in CSS with container query units, so it is correct before hydration.
- The text layer uses the ported `homography()` and is measured with `ResizeObserver`; it fades in once measured.
- If `engrave-top.jpg` is replaced, re-measure the four face corners in `src/components/BoardPreview.tsx` (`FACE`, `CX`, `CY`).

## Decided by Boardstory (2026-12-03)

- **Orders** go to **Neon PostgreSQL via Drizzle** (`src/db/schema.ts`, `src/server/orders/drizzle-sink.ts`). Each row stores customer,
  address, engraving (as approved), amount, payment method, fulfilment `status`, `design_status` and `serviceability`. The JSON
  file sink is development-only.
- **Admin dashboard** at `/admin` (staff only): order list filtered by status, design status, PIN serviceability, date
  (IST) and ref; order page with the engraving on `BoardPreview` (labelled a digital preview) plus the exact text to engrave,
  customer and address; actions to approve the design / request changes, mark the PIN serviceable / unserviceable, move
  fulfilment, and keep an internal note. See "Admin dashboard" below.
- **PIN codes**: any syntactically valid PIN is accepted and stored as `serviceability = 'unverified'`. The team verifies before
  confirming. `src/server/pincode.ts` is the seam for Shiprocket.
- **Legal pages**: `/terms`, `/privacy`, `/shipping-policy`, `/returns-cancellation` (plus the combined `/shipping-returns`).
  Shipping and returns copy is the approved §10 text. Terms and Privacy are **drafts for legal review**, written only from the
  supplied policy and what the site actually does; unresolved details are bracketed placeholders in `BUSINESS` in
  `src/config/site.ts`.
- **Analytics**: GA4 and Meta Pixel are wired but load only when an ID is set **and** the visitor accepts the decline-by-default
  banner. Client events: product view, personalization started (first Desk edit), personalization completed (Order click after
  editing), checkout initiated, COD order placed (a custom event, never `purchase`). Order confirmed / delivered are server-side
  calls in `src/server/conversions.ts` (still no-op stubs until server credentials exist), fired by the admin dashboard only on
  the pending → confirmed and → delivered transitions, so an unconfirmed COD order never counts as a purchase. Analytics never
  loads on `/admin`.
  No PII in any event.

## Admin dashboard (built 2026-12-03)

- **Auth — staff-only, no third-party provider (chosen by Claude; no paid service).** Staff accounts are listed in the
  `ADMIN_USERS` env var as `name:salt.hash` (scrypt, N=2^15), generated with `npm run admin:hash-password -- <name>`.
  A sign-in sets a stateless HMAC-SHA256-signed, `HttpOnly`, `SameSite=Strict`, `Secure` (in production) cookie scoped to
  `/admin`, valid 12 hours, signed with `ADMIN_SESSION_SECRET` (≥ 32 chars). Each token carries a fingerprint of the user's
  password hash, so changing or removing an entry signs that person out; rotating the secret signs everyone out. Sign-in is
  rate-limited per IP (10 per 10 minutes, same in-memory limiter as orders) and does the scrypt work even for unknown names.
  `src/proxy.ts` redirects requests without a cookie to `/admin/login`; every admin page and server action re-checks the
  session (`requireStaff()`). Why: a handful of staff, one shared deployment, no customer accounts — a provider (Clerk,
  Auth0, …) would add cost and a third party holding staff identities for no gain yet. Swap point: `src/server/admin/session.ts`.
  Not included: roles/permissions (every staff member can do everything), 2FA, self-service password reset.
- **Fulfilment rules** (`src/server/admin/workflow.ts`): pending → confirmed → engraving → packed → dispatched → delivered;
  boards with no engraving skip engraving; pending/confirmed/engraving/packed → cancelled; dispatched (refused/RTO) or
  delivered → returned. Confirming requires the design approved (or not required) **and** the PIN marked serviceable. Design
  review and PIN checks are only possible while pending. Moves stamp `confirmed_at`, `dispatched_at`, `delivered_at`,
  `cancelled_at` and the new `returned_at`; cancel/return ask for confirmation.
- **Audit trail**: new `order_events` table (migration `drizzle/0001_admin.sql`) records who changed what (enum values only,
  never customer data or note text) and when; shown as the order's history.
- **Concurrency**: every update is conditional on the state the staff member saw (status, design, PIN), so two people acting
  at once can't double-confirm or confirm over a design change; the loser is told to reload. The purchase event fires only
  for the update that won. (neon-http has no interactive transactions; the order update and its audit row are two statements.)
- **Local development**: `DATABASE_URL=pglite:./data/pglite` runs real Postgres in-process (dev only; refused in production).
  `npm run dev:setup` creates it with sample (fictional) orders and a dev admin login in `data/dev-admin.txt`.
- **Tests**: `npm run verify:admin` (auth, rules, guarded updates, audit trail, filters, conversion hooks against PGlite).

## Still open

1. **Design confirmation (§12.1)** — undecided; the approved copy ("…of design confirmation") ships. Flip
   `DESIGN_CONFIRMATION` in `src/config/site.ts` to `'checkout'` (copy becomes "…of your order") or `'whatsapp'`
   (confirmation page adds a line saying to expect a WhatsApp message; that line is draft copy).
2. **Neon credentials** — not provided. The Drizzle sink is verified against PGlite (`npm run verify:db`); the Neon HTTP
   driver path itself is untested until a `DATABASE_URL` exists.
3. **Legal placeholders** — registered name, address, GSTIN, grievance officer, jurisdiction, retention period, dates.
4. **Reshoot (§12.6)** — photos are 758px concept crops; the gift-box band is visibly soft on desktop.
5. **Digital-preview labels** — the approved design labels the hero, Desk, final CTA and confirmation previews; the
   Two-sides "side you keep", idea tiles and checkout summary previews rely on the footer note. Boardstory to confirm
   whether those need their own label.
6. **Rate limiting** is in memory (per instance). Behind a multi-instance/serverless host, move it to a shared store.
7. **Confirmation page** shows personal details only from the same browser tab's sessionStorage (refs are guessable, so
   there is deliberately no public lookup by ref). Opened elsewhere it shows the ref and next steps only.
8. **Admin follow-ups (not built)** — editing an order's engraving after "request changes" (today the team records the
   decision and fixes the text with the customer out of band); retracting the purchase event when a confirmed order is
   cancelled or returned (`conversions.ts` has no such call yet); staff roles; Shiprocket serviceability lookup to pre-fill
   the PIN check (`src/server/pincode.ts`).
