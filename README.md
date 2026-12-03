# InaraVest App

A TypeScript monorepo for **InaraVest**, an investment-gift registry. A signed-in user creates a registry for an occasion (wedding, graduation, etc.) with a goal amount and a chosen investment type. Anyone with the share link can record a gift to it, and the creator tracks progress on a dashboard.

> **Status: MVP / prototype.** Contributions are recorded as database rows only. There is no payment processing, no payout or investment integration, and no notification system (no SMS, voice, push or email) in this code. It is not described here as a production service.

The sibling repository [ToriEl-2640/inaravest](https://github.com/ToriEl-2640/inaravest) describes the Solana-based concept for the same product. This repo does not contain any Solana code.

## What the backend does

- REST API (Express 5) under `/api`, with a contract defined in OpenAPI (`lib/api-spec/openapi.yaml`).
- Authentication with Clerk. Only registry creators sign in; gifting is anonymous.
- PostgreSQL via Drizzle ORM, with two tables: `registries` and `contributions`.
- Request and response validation with Zod schemas generated from the OpenAPI spec (Orval).
- Ownership checks: only a registry's creator can update it or read its full contribution list (401 if signed out, 403 if not the owner).
- Registry totals (`currentAmount`, `contributorCount`) are computed on read from `contributions`, not stored.
- Structured request logging with pino, with `Authorization` and cookie headers redacted.
- A production-only reverse proxy for Clerk's Frontend API (`/api/__clerk`).

## Architecture

```mermaid
flowchart LR
  Browser["React + Vite SPA<br/>artifacts/inaravest"] -- "/api/* (cookie session)" --> API["Express 5 API<br/>artifacts/api-server"]
  Browser -- "sign-in UI" --> Clerk[(Clerk)]
  API -- "clerkMiddleware / getAuth" --> Clerk
  API -- "prod only: /api/__clerk proxy" --> Clerk
  API -- "Drizzle + pg" --> DB[(PostgreSQL)]
  Spec["openapi.yaml<br/>lib/api-spec"] -- Orval --> Zod["@workspace/api-zod"]
  Spec -- Orval --> Hooks["@workspace/api-client-react"]
  Zod --> API
  Hooks --> Browser
```

The OpenAPI file is the source of truth. Orval generates the Zod schemas the API validates with and the React Query hooks the frontend calls.

## API

Base path: `/api`. All bodies are JSON.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/healthz` | none | Health check, returns `{"status":"ok"}` |
| POST | `/registries` | Clerk session | Create a registry; the slug is generated from the title plus a random suffix |
| GET | `/registries/mine` | Clerk session | List registries owned by the caller, newest first |
| GET | `/registries/{slug}` | none | Public registry view with computed totals |
| PATCH | `/registries/{slug}` | Clerk session, owner only | Update title, description, goal amount or investment type |
| GET | `/registries/{slug}/manage` | Clerk session, owner only | Registry plus its contributions |
| GET | `/registries/{slug}/contributions` | none | List contributions for a registry |
| POST | `/registries/{slug}/contributions` | none | Record a contribution (`amount` required; name defaults to "Anonymous") |
| GET | `/stats/platform` | none | Totals: registries, amount pooled, contributions, distinct contributor names |

Error shape: `{ "error": "<message>" }` with 400 (validation), 401, 403 or 404.

## Authentication

- The API mounts `@clerk/express` `clerkMiddleware`, and a `requireAuth` guard reads `getAuth(req).userId`.
- The browser uses `@clerk/react`. Fetches rely on Clerk's session cookie, not a bearer header.
- Ownership is stored in `registries.creator_user_id` (the Clerk user ID) and compared on PATCH and `/manage`. The ID is stripped from public responses.

## Data model

`lib/db/src/schema/registries.ts`

- **registries**: `id` (uuid), `slug` (unique), `creator_user_id`, `occasion`, `custom_occasion_label`, `title`, `description`, `goal_amount` numeric(14,2), `investment_type`, `creator_name`, `created_at`, `updated_at`.
- **contributions**: `id` (uuid), `registry_id` (FK, cascade delete), `contributor_name`, `amount` numeric(14,2), `message`, `created_at`.

Occasions: wedding, graduation, baby_arrival, business_launch, housewarming, birthday, retirement, custom. Investment types: stocks_etfs, high_yield_savings, business_capital, crypto. These are labels only; nothing is invested.

The schema is applied with `drizzle-kit push`. There are no migration files.

## Tech stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, Clerk (`@clerk/express`), pino / pino-http, `http-proxy-middleware`, esbuild bundle
- DB: PostgreSQL, Drizzle ORM, drizzle-kit, drizzle-zod
- Contract and codegen: OpenAPI 3.1, Orval, Zod
- Frontend: React 19, Vite 7, wouter, TanStack Query, Tailwind 4, shadcn/ui, `@clerk/react`

## Project structure

```
artifacts/
  api-server/      Express API (src/app.ts, routes/, middlewares/, lib/logger.ts, build.mjs)
  inaravest/       React web app (pages: home, create, registry-public, registry-manage, my-registries)
  mockup-sandbox/  Replit UI mockup preview tool
lib/
  api-spec/        openapi.yaml + Orval config
  api-zod/         generated Zod schemas
  api-client-react/ generated React Query hooks + fetch wrapper
  db/              Drizzle schema, pg pool, drizzle-kit config
scripts/           workspace scripts (post-merge.sh)
.github/workflows/deploy-pages.yml
```

## Setup

Requires Node.js 24, pnpm, a PostgreSQL database and a Clerk application.

```bash
pnpm install
cp .env.example .env   # fill in values; export them in your shell, the code does not load .env itself
pnpm --filter @workspace/db run push        # create tables
pnpm --filter @workspace/api-server run dev # builds, then starts the API on $PORT
pnpm --filter @workspace/inaravest run dev  # needs PORT and BASE_PATH set
```

Environment variable names (see `.env.example`):

| Name | Used by | Required |
|---|---|---|
| `DATABASE_URL` | API, drizzle-kit | yes |
| `PORT` | API, frontend dev server | yes |
| `CLERK_SECRET_KEY` | API (auth, Clerk proxy) | yes for auth |
| `CLERK_PUBLISHABLE_KEY` | API | yes for auth |
| `VITE_CLERK_PUBLISHABLE_KEY` | frontend | yes (app throws without it) |
| `BASE_PATH` | frontend build/dev | yes |
| `VITE_CLERK_PROXY_URL` | frontend | optional |
| `LOG_LEVEL` | API | optional |

Other commands:

```bash
pnpm run typecheck                          # libs + artifacts
pnpm run build                              # typecheck, then build every package
pnpm --filter @workspace/api-spec run codegen   # regenerate Zod schemas and hooks after editing openapi.yaml
```

The frontend dev server does not proxy `/api` in the checked-in Vite config, so run it behind a path router (as Replit does) or add a proxy locally.

## Deployment

- **Replit**: `.replit` and each artifact's `artifact.toml` define the dev and production services. The API runs `node artifacts/api-server/dist/index.mjs` on port 8080 with a `/api/healthz` startup check; the frontend is served as static files.
- **GitHub Pages**: `.github/workflows/deploy-pages.yml` builds the workspace on push to `main` and publishes `artifacts/inaravest/dist/public`. This publishes only the static frontend. The API is not deployed by this workflow.

## Limitations and roadmap

- No payment provider integration: contributions are unverified records. Anyone can POST any amount to any registry.
- No rate limiting or abuse protection on the public write endpoint. CORS reflects any origin with credentials enabled.
- No automated tests; the only checks are TypeScript typechecks.
- No migrations (schema push only).
- `GET /registries/mine` runs one aggregate query per registry (N+1).
- The Pages build has no API base URL configured, so a Pages-hosted frontend cannot reach an API unless one is wired up with `setBaseUrl`.
- Amounts are formatted in Naira in the UI; there is no multi-currency support.
- Possible next steps: payment gateway with webhook-verified contributions, migrations, tests, rate limiting, restricted CORS.
