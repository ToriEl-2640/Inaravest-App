---
name: drizzle-kit push interactive prompt workaround
description: drizzle-kit push hangs in non-TTY environments on column conflicts — workaround is manual SQL first, then push to confirm.
---

In non-TTY environments (agent shells, CI), `drizzle-kit push` hangs when it detects a column rename or type conflict — it prompts interactively for "create column / rename column / etc." and never gets an answer.

**How to apply:**
1. Apply the DDL change directly via SQL (`ALTER TABLE ... DROP COLUMN ...; ALTER TABLE ... ADD COLUMN ...;`).
2. Re-run `drizzle-kit push` — it should now see no diff and exit cleanly.
3. Do NOT attempt `drizzle-kit push --force` or pipe `y` into it; both are unreliable in this env.

**Why:** drizzle-kit v0.x reads stdin for conflict resolution, which blocks indefinitely without a TTY.
