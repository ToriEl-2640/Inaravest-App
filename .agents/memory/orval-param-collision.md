---
name: Orval path+query param collision
description: Codegen (orval) breaks when a single OpenAPI operation has both a path param and a query param, because it generates two conflicting exports both named `<OperationId>Params`.
---

When an operation has a path param (e.g. `slug`) and a query param (e.g. an `editToken`) together, Orval's zod client emits a `<OperationId>Params` zod object for the path params in `generated/api.ts`, while its typescript-schema output emits a separate `<OperationId>Params` TS type (holding the query fields) in `generated/types/`. Both are re-exported from the same barrel, causing a TS2308 "already exported a member" error.

**Why:** Discovered while building an edit-token-gated update endpoint (`PATCH /registries/{slug}?editToken=...`) — the query param and path param sat on the same operation.

**How to apply:** For any secondary/auth-like identifier that would otherwise be a query param alongside a path param, use a request header instead (e.g. `X-Edit-Token`). This sidesteps the collision entirely and reads more naturally as an auth token. Purely path-only or purely query-only operations do not hit this bug.

Separately: generated hooks that need custom headers (e.g. `useUpdateRegistry`, `useGetRegistryForManagement`) take them via the hook's `request: { headers }` option set once at hook instantiation — not as a field on the per-call mutate/query variables object.
