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
- Required env: `DATABASE_URL` — Postgres connection string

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
- `artifacts/api-server/src/routes/bakery.ts` — authenticated profile and order endpoints
- `lib/db/src/schema/bakery.ts` — customer profiles and orders
- `lib/api-spec/openapi.yaml` — API contract; regenerate clients after changes
- `SUPABASE_DATABASE_URL` — secure Supabase Postgres connection used by the API in production; never put it in frontend code
- `USE_SUPABASE_DATABASE=true` — optional development flag; enable only after the Supabase connection and data copy are verified

## Architecture decisions

- Clerk owns authentication; only verified-email customers can save profiles or view/place their own orders.
- First-time guest checkout preserves details during account verification, then saves them to the verified account.
- Online payment is deliberately simulated: never collect card details or claim real funds were charged.
- Cash orders are recorded with payment due on delivery/pickup; no external payment gateway or fulfilment notification is connected.
- Supabase Postgres is the production target. Development stays on Replit PostgreSQL until `USE_SUPABASE_DATABASE=true` is set after verifying the Supabase connection and bakery data copy.

## Product

The approved storefront supports Single/Half Dozen/Dozen selection, persistent browser cart, live totals, delivery or pickup, first-order code WELCOME10, simulated online payment, cash payment, order confirmations and customer-owned order history.

## User preferences

Preserve the approved layout, branding, colors, typography, imagery and animations. Reuse components and avoid unnecessary redesign/refactoring. Do not show “preview” or “design” labels in customer-facing copy.

Do not show Sign In or Track Order in the header on any page, including mobile navigation.

## Gotchas

The first-order ad appears only after refreshing the homepage. Normal crunch playback reveals it when the audio finishes. If autoplay/audio loading is blocked, reveal it after the visual bite rather than hiding the promotion indefinitely; keep the sound-enable control available.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
