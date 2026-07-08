# InaraVest

InaraVest turns celebratory gift money (weddings, graduations, business launches, etc.) into real investments — friends and family gift into a shareable registry, and the pooled funds go toward the creator's chosen investment vehicle instead of physical presents.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/inaravest run dev` — run the InaraVest web frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec (run after editing `lib/api-spec/openapi.yaml`)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (`artifacts/api-server`)
- Frontend: React + Vite + wouter + TanStack Query + shadcn/Tailwind (`artifacts/inaravest`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec) → `@workspace/api-client-react` (hooks) + `@workspace/api-zod` (schemas)
- Build: esbuild (CJS bundle)

## Where things live

- API contract (source of truth): `lib/api-spec/openapi.yaml`
- DB schema: `lib/db/src/schema/registries.ts` (`registriesTable`, `contributionsTable`)
- Backend routes: `artifacts/api-server/src/routes/registries.ts` (CRUD + contributions), `routes/stats.ts` (platform stats)
- Frontend pages: `artifacts/inaravest/src/pages/` — `home`, `create`, `registry-public` (`/r/:slug`), `registry-manage` (`/r/:slug/manage`), `my-registries`
- Local registry/edit-token tracking: `artifacts/inaravest/src/hooks/use-local-registries.ts` (localStorage only, no server-side auth)

## Architecture decisions

- **No user accounts/login for MVP.** Registry creation returns a one-time `editToken` (stored client-side in `localStorage`) that must be sent as the `X-Edit-Token` header to update the registry or view the creator dashboard. This keeps the "create and share instantly" flow frictionless.
- `currentAmount` / `contributorCount` are **not stored** on the registry row — they're computed on read via aggregation over `contributions` (simplest correctness guarantee, avoids denormalization drift; registries/read volume is expected to be low relative to complexity savings).
- Money amounts are stored as Postgres `numeric` (strings at the DB layer) and converted to/back from `number` at the API boundary — the OpenAPI contract and generated hooks always deal in plain numbers (Naira).
- The edit token is deliberately never included in public registry/contribution responses — only the one-time creation response (`RegistryWithToken`) and the token-gated manage endpoint's internal comparison include it.

## Product

- **Home (`/`)** — landing page with tagline, live platform stats, CTA to start a registry.
- **Create (`/create`)** — pick an occasion (wedding, graduation, baby arrival, business launch, housewarming, birthday, retirement, or custom), set a title/description/goal and investment type (stocks & ETFs, high-yield savings, business capital, crypto). Returns a shareable link and a private edit link.
- **Public registry (`/r/:slug`)** — anyone with the link can see progress toward the goal, recent gifts, and gift money via preset Naira amount chips or a custom amount.
- **Manage dashboard (`/r/:slug/manage`)** — creator-only view (gated by the edit token, either auto-loaded from `localStorage` or pasted in) to see the full contribution list and edit registry details.
- **My Registries (`/my-registries`)** — lists registries this browser has created, from `localStorage`.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/api-spec/openapi.yaml`, always rerun codegen (`pnpm --filter @workspace/api-spec run codegen`) before touching frontend/backend code that consumes the new types.
- Orval collides on generated type names when a single operation has both a path param and a query param with the same combined name (`<Operation>Params`) — prefer a request header for secondary identifiers (like an edit token) instead of a query param to avoid this.
- Hooks like `useUpdateRegistry`/`useGetRegistryForManagement` take custom headers via the hook's `request: { headers }` option (set once at hook instantiation), not as a field on the per-call mutate/query variables.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
