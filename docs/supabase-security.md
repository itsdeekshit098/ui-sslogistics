# How Supabase security works in this app

Who can read or change data, and which layer stops them. Read this before adding a route or a table, or before someone asks "is the publishable key in the browser a leak?".

## The three keys

| Key | Where it lives | What it can do |
|---|---|---|
| Publishable (anon) key, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Shipped to browsers; visible in the network tab on sign-in | Talk to Supabase as "anonymous", or as a signed-in user once it carries that user's token. Everything it can reach is decided by row level security (RLS). Not a secret. |
| A user's access token (JWT) | Cookie `sb-<project>-auth-token`, set at login | Identifies one user and carries `app_metadata.role`. RLS policies and our routes read the role from it. |
| Service-role key, `SUPABASE_SERVICE_ROLE_KEY` | Server only (Next.js routes, GitHub Actions scripts) | **Bypasses RLS completely.** Full read and write on every table and bucket. Never reaches a browser or the mobile app. |

`src/lib/supabase.ts` builds `supabaseAdmin` from the service-role key and refuses to start without it, so it can never silently fall back to the anon key.

## How this app uses them

```text
Browser / Flutter app  ->  Next.js /api route  ->  supabaseAdmin (service role)  ->  Postgres / Storage
```

- Clients never talk to Supabase's data API themselves. Login goes through `POST /api/auth/login`, and the session lives in cookies. The sign-in request to Supabase does show the publishable key; that is expected.
- Because every route queries with the service role, **RLS does not protect anything that goes through a route**. The protection is the check at the top of the handler:

| Helper (`src/lib/auth.ts`) | Lets in |
|---|---|
| `requireUserAuth` | any valid role (admin, staff, driver, superadmin) |
| `requireAdminAuth` | admin, staff, superadmin (anyone who can edit) |
| `requireStrictAdminAuth` | admin and superadmin only |
| `requireSuperAdminAuth` | superadmin only |

- A route that forgets its helper is open to anyone who can reach it, so a missing check is a data leak, not a style issue. The middleware (`src/utils/supabase/middleware.ts`) turns away signed-out API calls first, but it does not know which role a route needs.
- Roles come from `app_metadata.role`, never `user_metadata`, which users can edit themselves.

## What RLS is for here

RLS is the second layer. It guards the one path that does not go through our routes: someone taking the publishable key from the browser and calling Supabase's data API directly.

```bash
curl https://<project>.supabase.co/rest/v1/activity_log \
  -H "apikey: <publishable key>"
```

| Table state | Answer to that request |
|---|---|
| RLS off | `200` with **every row**. The database is public. |
| RLS on, no policy | `200` with `[]` (deny all). |
| RLS on, policy allows this user | Their rows, when the request also carries their token in `Authorization: Bearer <access token>`. |

An empty `[]` rather than an error is how Postgres RLS behaves: rows the caller may not see are filtered out, not refused. It is not a sign that the table is empty.

The repo's rule (root `CLAUDE.md`): **RLS stays enabled on every table.** The `sql/` files turn it on with no policies, which means the data API is closed to everyone and only the service role (our routes and scripts) can read or write. If a policy is ever added to let users query directly, base it on `auth.jwt() -> 'app_metadata' ->> 'role'`.

New tables are not protected until you enable RLS on them, and Supabase does not do it for you when you create one in SQL. A new `sql/NN_*.sql` file must include `alter table ... enable row level security`.

## Calling the API by hand

Our routes want the session cookie, not a bearer token:

```bash
curl http://localhost:3000/api/vehicles \
  -H "Cookie: sb-<project>-auth-token=<value copied from a signed-in browser>"
```

A bearer token on its own is not enough. Signed-out or revoked requests get `401` with `code: "SESSION_INVALID"`. Calling Supabase's data API directly is the other case, where the `apikey` header plus a user token is what counts, as in the table above.

## Checklist for a new route or table

1. Route: pick the right `require...Auth` helper before any query, and add it before reading the body. Money routes use `requireStrictAdminAuth`, GET included.
2. Table: `enable row level security` in the same SQL file; add no policy unless a client must query it directly.
3. Never import `supabaseAdmin` into client code, and never put the service-role key in a `NEXT_PUBLIC_` variable.
4. Check from outside: the curl above with only the publishable key should return `[]` for the new table.

## Related

- Auth and session rules: `CLAUDE.md` ("Auth architecture").
- SQL conventions and the latest file number: `.claude/rules/database-and-money.md`.
