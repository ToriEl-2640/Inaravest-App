# InaraVest

InaraVest turns celebratory gift money (weddings, graduations, business launches and similar occasions) into investments. A creator opens a shareable gift registry, friends and family contribute, and the pooled amount is directed to the creator's chosen investment type instead of physical gifts. Amounts are shown in Nigerian naira.

## Features

- Public landing page with platform stats (registries, amount pooled, contributors).
- Registry creation (signed-in users): occasion, title, description, goal amount, investment type (`stocks_etfs`, `high_yield_savings`, `business_capital`, `crypto`).
- Public registry page at `/r/:slug` showing progress and a form to record a gift. Guests do not need an account.
- Owner dashboard at `/r/:slug/manage` listing all contributions (owner only; others get 403).
- "My registries" page for signed-in users.
- Clerk-based sign-in and sign-up.

## Architecture

pnpm monorepo (Node.js 24, TypeScript 5.9):

| Path | Package | Role |
| --- | --- | --- |
| `artifacts/api-server` | `@workspace/api-server` | Express 5 API, mounted under `/api`, Clerk middleware, pino logging |
| `artifacts/inaravest` | `@workspace/inaravest` | React + Vite + wouter + TanStack Query + Tailwind/shadcn web app |
| `artifacts/mockup-sandbox` | `@workspace/mockup-sandbox` | Vite sandbox for UI mockups |
| `lib/api-spec` | | OpenAPI spec (source of truth) and Orval codegen |
| `lib/api-client-react` | | Generated React Query hooks |
| `lib/api-zod` | | Generated Zod schemas |
| `lib/db` | `@workspace/db` | Drizzle ORM schema and Postgres connection |

`currentAmount` and `contributorCount` are computed from the `contributions` table on read. Money is stored as Postgres `numeric`.

### API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/healthz` | none |
| GET | `/api/stats/platform` | none |
| POST | `/api/registries` | signed in |
| GET | `/api/registries/mine` | signed in |
| GET | `/api/registries/:slug` | none |
| PATCH | `/api/registries/:slug` | owner |
| GET | `/api/registries/:slug/manage` | owner |
| GET | `/api/registries/:slug/contributions` | none |
| POST | `/api/registries/:slug/contributions` | none |

### Data model

`registries` (slug, creator_user_id, occasion, title, description, goal_amount, investment_type, creator_name, timestamps) and `contributions` (registry_id, contributor_name, amount, message, created_at; cascade delete).

## Getting started

Requirements: Node.js 24, pnpm, a Postgres database, and a Clerk application.

```bash
pnpm install
cp .env.example .env   # fill in values, then export them in your shell or load them with your tool of choice
pnpm --filter @workspace/db run push          # create tables
pnpm --filter @workspace/api-server run dev   # API (set PORT, e.g. 8080)
pnpm --filter @workspace/inaravest run dev    # web app (set PORT and BASE_PATH=/)
```

The code does not load `.env` automatically, so the variables must be present in the process environment.

Other commands:

- `pnpm run typecheck`: typecheck all packages.
- `pnpm run build`: typecheck and build everything.
- `pnpm --filter @workspace/api-spec run codegen`: regenerate hooks and schemas after editing `lib/api-spec/openapi.yaml`.

## Deployment

- `.github/workflows/deploy-pages.yml` builds the web app and publishes it to GitHub Pages with `BASE_PATH=/Inaravest-App/`. This deploys the static frontend only; the API server and database must be hosted separately for the app to work.
- `.replit` and `artifacts/*/.replit-artifact/artifact.toml` hold the Replit configuration (API on port 8080 at `/api`, frontend at `/`).

## Current limitations

- Contributions are recorded in the database only. There is no payment processing and no integration with an investment provider.
- No automated tests.

## License

MIT (see `package.json`).
