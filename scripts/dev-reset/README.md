# Dev reset

Loads realistic test data into a **development** Supabase project. Never run it against the
project the live app uses.

To start from empty, clear the business tables in the dev project's SQL editor yourself and
empty the two storage buckets in the Dashboard. Keep the `auth` schema (users and roles),
`system_settings` and `lookup_options`. There is deliberately no wipe script in the repo.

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
