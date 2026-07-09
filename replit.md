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
- Auth env (auto-provisioned by Replit Clerk): `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (`artifacts/api-server`) + `@clerk/express` middleware
- Frontend: React + Vite + wouter + TanStack Query + shadcn/Tailwind + `@clerk/react` (`artifacts/inaravest`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec) → `@workspace/api-client-react` (hooks) + `@workspace/api-zod` (schemas)
- Build: esbuild (CJS bundle)

## Where things live

- API contract (source of truth): `lib/api-spec/openapi.yaml`
- DB schema: `lib/db/src/schema/registries.ts` (`registriesTable`, `contributionsTable`)
- Backend routes: `artifacts/api-server/src/routes/registries.ts` (CRUD + contributions), `routes/stats.ts` (platform stats)
- Frontend pages: `artifacts/inaravest/src/pages/` — `home`, `create`, `registry-public`, `registry-manage`, `my-registries`
- Clerk proxy middleware: `artifacts/api-server/src/middlewares/clerkProxyMiddleware.ts`
- Naira formatter: `artifacts/inaravest/src/lib/format-naira.ts`

## Architecture decisions

- **Clerk-based authentication.** Only registry creators need accounts (guests gift anonymously). Auth is cookie-based on web — no `Authorization: Bearer` headers in browser fetch calls. `@clerk/express` `clerkMiddleware` is mounted on the API server; `requireAuth` checks `getAuth(req).userId`.
- **`creatorUserId` ownership model.** `registries.creator_user_id` holds the Clerk userId. `PATCH /registries/:slug` and `GET /registries/:slug/manage` compare `existing.creatorUserId === userId` and 403 on mismatch. The old `editToken`/`X-Edit-Token` model has been removed entirely.
- **`currentAmount` / `contributorCount` are not stored** on the registry row — computed on read via aggregation over `contributions` (avoids denormalization drift).
- Money amounts stored as Postgres `numeric`, converted to/from JS `number` at the API boundary.
- **Vault Blue theme.** Light neutral background, deep blue primary (`hsl(217, 91%, 40%)`), sky accent (`hsl(199, 89%, 48%)`). Configured via CSS variables in `artifacts/inaravest/src/index.css`. Tailwind v4 + Clerk requires `@layer theme, base, clerk, components, utilities;` before `@import 'tailwindcss'` and `tailwindcss({ optimize: false })` in `vite.config.ts`.
- **Demo account.** The 3 seed registries are owned by Clerk user `user_3GFAB1vYqqv3oVX7uzk5wpo8Mbc` (email: `demo@inaravest.com`). Created via Clerk Backend API and rows updated in dev DB.

## Product

- **Home (`/`)** — public landing page; signed-in users are auto-redirected to `/my-registries`.
- **Sign In/Up (`/sign-in`, `/sign-up`)** — custom Clerk-branded pages (Vault Blue appearance, InaraVest logo).
- **Create (`/create`)** — protected; pick occasion, set title/goal/investment type. On success, redirected to manage dashboard.
- **Public registry (`/r/:slug`)** — public; anyone can see progress and gift money.
- **Manage dashboard (`/r/:slug/manage`)** — protected; must be registry owner (403 for others, 401 redirects to sign-in).
- **My Registries (`/my-registries`)** — user portal; lists all registries owned by signed-in user via `GET /registries/mine`.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/api-spec/openapi.yaml`, always rerun codegen (`pnpm --filter @workspace/api-spec run codegen`) before touching frontend/backend code that consumes the new types.
- Orval collides on generated type names when a single operation has both a path param and a query param — prefer a request header for secondary identifiers to avoid this.
- **drizzle-kit push interactive prompt:** In non-TTY CI/agent environments, `drizzle-kit push` hangs on column rename/retype conflicts because it prompts interactively. Workaround: apply the DDL change manually via SQL first (`ALTER TABLE ... ADD/DROP COLUMN`), then re-run `drizzle-kit push` to confirm no diff.
- **Clerk Tailwind v4:** Must set `tailwindcss({ optimize: false })` in `vite.config.ts` and add `@layer theme, base, clerk, components, utilities; @import 'tailwindcss'; @import '@clerk/themes/shadcn.css';` in `index.css`, or Clerk UI renders correctly in dev but is broken in prod builds.
- **Clerk publishableKey:** Must use `publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)` from `@clerk/react/internal` — never the raw env var directly.
- **Clerk wouter routing:** Sign-in/up `<Route>` paths must be exactly `/sign-in/*?` and `/sign-up/*?` (the `/*?` optional wildcard). `<SignIn>` and `<SignUp>` props `path` must be full browser paths including `basePath`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
