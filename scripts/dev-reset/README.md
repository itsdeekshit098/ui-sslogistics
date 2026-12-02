# Dev reset

Empties a **development** Supabase project's business data and leaves everything else, so
fresh test data can be loaded. Never run against the project the live app uses.

1. `01-preview.sql`: read-only list of tables, row counts and what would be wiped.
2. `02-wipe.sql`: wipes. Refuses to run until its `confirmation` line is edited.
3. Empty the two storage buckets in the Dashboard.

Kept: the `auth` schema (users, roles), the schema, `system_settings`, `lookup_options`.
These are not numbered `sql/` migrations on purpose; they change data, not the schema.

## Loading fresh data

`seed.js` loads realistic, fictional operating data through the app's own API routes from a
signed-in browser (a Chrome window opens on `/login`; you sign in, the script never sees the
password). It needs the dev server on :3000 pointed at the dev project, and it refuses to run
if the database still has vehicles it did not create.

    node scripts/dev-reset/seed.js base drivers money payments driverops ops verify

Stages: `base` (firm, bank account, lenders, vehicles), `drivers`, `money` (clients, loans,
private funding), `payments` (EMIs, funding interest), `driverops` (salary rates, attendance,
advances), `ops` (diesel, technician, vendor, repair), `verify` (saves the app's own figures to
the seed folder for checking by hand). Re-running skips what exists (state in
`$TMPDIR/ss-seed/state.json`); refusals and 5xx go to `issues.json` in the same folder.
