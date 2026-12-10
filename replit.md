# ONE MORE BITE Bakery

An English/Arabic bakery storefront with customer accounts, cart, delivery/pickup checkout, simulated online payments, cash payments and saved order tracking.

## Run & Operate

- `artifacts/one-more-bite: web` — managed storefront workflow, served at `/`
- `artifacts/api-server: API Server` — managed API workflow, served at `/api`
- `artifacts/mockup-sandbox: Component Preview Server` — original canvas designs, retained for reference
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `SUPABASE_DATABASE_URL` for the API database; `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Supabase Auth. The publishable key is non-privileged; never expose a service-role key or database URL.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/one-more-bite/src/components/bakery/` — approved bakery pages, shared styling, animations and account/checkout UI
- `artifacts/one-more-bite/public/images/` — supplied bakery photos, transparent logos, ad images and crunch audio
- `artifacts/api-server/src/routes/bakery.ts` — public product listing and authenticated profile/order endpoints
- `lib/db/src/schema/bakery.ts` — customer profiles and orders
- `lib/db/src/schema/bakery-products.ts` — bilingual Supabase product catalog
- `lib/db/src/seed-bakery-products.ts` — idempotent initial catalog seed; storefront product data is fetched from the public API
- `lib/api-spec/openapi.yaml` — API contract; regenerate clients after changes
- `SUPABASE_DATABASE_URL` — secure Supabase Postgres connection used by the API; never put it in frontend code
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase Auth URL and public key; the key is stored in Replit Secrets and is intentionally used by the browser
- `USE_SUPABASE_DATABASE=true` — development database selector; currently enabled after the verified Supabase data copy

## Architecture decisions

- Supabase Auth owns authentication; the API verifies access tokens and only verified-email customers can save profiles or view/place their own data.
- Supabase Auth redirects are built from the active browser origin. Set the Supabase Site URL to the published app origin (`https://ONEMOREBITE.replit.app` currently), allow the production and current development `/auth/callback` URLs, and keep confirmation/recovery email templates linked through `{{ .ConfirmationURL }}` rather than a hardcoded Site URL.
- Legacy customer profiles and orders keep their original IDs and link to Supabase users only after Supabase verifies the same email address.
- First-time guest checkout preserves details during account verification, then saves them to the verified account.
- Online payment is deliberately simulated: never collect card details or claim real funds were charged.
- Cash orders are recorded with payment due on delivery/pickup; no external payment gateway or fulfilment notification is connected.
- Supabase Postgres is the production target and current development database. Replit PostgreSQL remains unchanged as a point-in-time backup; new orders are written only to Supabase.
- Supabase `public.products` exposes active products to public reads only. Do not add unauthenticated product-write routes; trusted backend/database administration owns product changes.

## Product

The approved storefront supports Single/Half Dozen/Dozen selection, persistent browser cart, live totals, delivery or pickup, first-order code WELCOME10, simulated online payment, cash payment, order confirmations and customer-owned order history.

## User preferences

Preserve the approved layout, branding, colors, typography, imagery and animations. Reuse components and avoid unnecessary redesign/refactoring. Do not show “preview” or “design” labels in customer-facing copy.

Show Login and Sign Up in the header when logged out, and the signed-in user's name/email, Account, and Log out when authenticated. Do not show Track Order in the header.

## Gotchas

The first-order ad appears only after refreshing the homepage. Normal crunch playback reveals it when the audio finishes. If autoplay/audio loading is blocked, reveal it after the visual bite rather than hiding the promotion indefinitely; keep the sound-enable control available.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
