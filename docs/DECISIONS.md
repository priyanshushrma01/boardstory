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
- **Admin dashboard** (view/manage orders, approve designs, update fulfilment) is planned separately; the schema already has the
  status, design-approval and timestamp columns it needs. Not built here.
- **PIN codes**: any syntactically valid PIN is accepted and stored as `serviceability = 'unverified'`. The team verifies before
  confirming. `src/server/pincode.ts` is the seam for Shiprocket.
- **Legal pages**: `/terms`, `/privacy`, `/shipping-policy`, `/returns-cancellation` (plus the combined `/shipping-returns`).
  Shipping and returns copy is the approved §10 text. Terms and Privacy are **drafts for legal review**, written only from the
  supplied policy and what the site actually does; unresolved details are bracketed placeholders in `BUSINESS` in
  `src/config/site.ts`.
- **Analytics**: GA4 and Meta Pixel are wired but load only when an ID is set **and** the visitor accepts the decline-by-default
  banner. Client events: product view, personalization started (first Desk edit), personalization completed (Order click after
  editing), checkout initiated, COD order placed (a custom event, never `purchase`). Order confirmed / delivered are server-side
  stubs in `src/server/conversions.ts` for the admin flow, so an unconfirmed COD order never counts as a purchase.
  No PII in any event.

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
