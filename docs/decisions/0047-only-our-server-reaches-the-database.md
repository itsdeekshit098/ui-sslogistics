# 0047 — Only our server reaches the database, and scripts can't read the sign-in

- **Status:** Accepted
- **Date:** 2026-12-27
- **Area:** `sql/59`, `src/utils/supabase/cookieOptions.ts`, `src/lib/readAll.ts`, `next.config.ts`, `.github/workflows/`

## Situation

A review of the whole web app. Every API route checks the role, but Supabase also answers on its own address to the public key, for any table or function left open to it. New functions are open by default, and `revoke_old_user_sessions` ends the sessions of whatever user id it is given. Scripts on the page could read the sign-in cookies.

## Options considered

1. **Close only the functions known to be open** — rejected: some were made by hand and are not in `sql/`, so the list can't be trusted.
2. **Close everything in `public` to the public roles** — chosen: the app uses only the service key, so it needs none of it.
3. **A full content policy that also limits scripts** — not done: it needs a code made for each request, which stops pages being built ahead.

## Decision

- **`sql/59` closes every table, view and function in `public`** to the public roles and turns row level security on everywhere. A new function still gets its own `revoke`, as in `sql/55`.
- **Sign-in cookies are HttpOnly,** and Secure on a real build. Nothing in the browser read them.
- **A content policy without script rules:** who may frame the site, where forms may post, no plug-ins.
- **Reads that can pass 1,000 rows go through `readAll`.** The database stops there without saying so. It also throws a failed read, so a fault never shows as ₹0.
- **GitHub jobs that hold the database key** install fixed library versions and run no install scripts. The pull-request build uses dummy keys.

## Consequences

- `sql/59` is applied by hand and had not been run anywhere when this was written.
- A tool that reads the database with the public key would stop working; we know of none.
- The versions in `backup.yml` and `export-excel.yml` are updated by hand.
