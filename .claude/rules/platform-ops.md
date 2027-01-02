---
paths:
  - "scripts/**"
  - ".github/**"
  - "src/app/api/activity-log/**"
  - "src/app/api/system/**"
  - "src/app/api/notifications/**"
  - "src/app/api/admin/**"
  - "src/lib/sentry/**"
  - "instrumentation*.ts"
  - "next.config.ts"
  - "src/utils/supabase/middleware.ts"
  - "src/app/api/loans/**"
---

# Activity log, scheduled jobs, maintenance, push and Sentry

<!--
WHAT THIS FILE IS: a rule — project knowledge that Claude reads, not a program.
WHEN IT LOADS: automatically when Claude reads scripts/, .github/, the activity-log / system / notifications /
  admin API routes, Sentry config, next.config.ts, the auth middleware, or the loans routes.
WHY: these are the "invisible" parts — daily GitHub Actions scripts, the EMI auto-settle (a deliberate product
  decision, not a bug), maintenance mode, push tokens and error tracking. Nothing in the UI shows them, so
  they are easy to break without noticing.
EXAMPLE: before touching scripts/check-loan-emis.js, read why it inserts payment rows by itself.
-->

## Activity log retention

`activity_log` is append-only except for one path: `DELETE /api/activity-log?before=<iso>`, superadmin-only, driven by the "Clear Old Logs" button on `/admin/activity-log`. The server refuses any cutoff newer than `MIN_RETENTION_DAYS` (60), the UI runs a `?dryRun=true` count before the real delete, and the purge writes its own `PURGE_ACTIVITY_LOG` entry *after* deleting so the record of it survives. Deleting here does not break the money audit trail — `loan_payments`, `funding_entries` and `client_ledger_entries` each carry their own `created_by`, and reversals stay on the ledger permanently.

## Scheduled jobs

One daily GitHub Action for alerts, `.github/workflows/morning-alerts.yml` (8:30 am India), runs `scripts/morning-alerts.js` ([0049](../../docs/decisions/0049-one-morning-list-and-live-late-rows.md)). It talks to Supabase directly with the service-role key, not through Next.js. It asks three checks what people should be told (`check-loan-emis.js`: due tomorrow, 1/7/15/30 days late, last EMI within 7 days; `check-document-expiry.js`: 30/7/1/0 days; `check-trip-bookings.js`: 3/1/0 days; "today" is India's), saves one `notifications` row per person per thing, and only then sends: what is late, ends today or is tomorrow as its own alert, the rest as one list.

- **It never sends twice:** a thing already saved (`type` + metadata + its date) is left out, so keep the metadata field names in `scripts/lib/alertWords.js`. If that read fails it sends nothing.
- **One check failing never stops the others;** the job ends in error so GitHub shows it.
- **Rows are kept 60 days.** Shorter than the wait between two alerts about one paper (30 days, then 7) and it would forget and repeat.
- **Words** are in `scripts/lib/alertWords.js`, **who gets what** in `scripts/lib/morningPlan.js` (no sending, so it can be tested). The page and the Flutter app read `type` and metadata, never the words.

Before any of that, `check-loan-emis.js` **auto-settles** every EMI whose due date has passed with nothing logged against it (`autoSettleOverdueEmis`): it inserts a real `loan_payments` row itself (`payment_method: 'AUTO'`, `paid_on` = the due date), on the assumption the mandate went through. This is a deliberate product decision, not a bug — it trades ledger accuracy for zero manual "mark paid" clicks, on the basis that a genuine miss gets caught externally (the lender chases it) rather than by the app. Consequences worth knowing before touching this code: `loan_balances.outstanding` and `loan_installment_state.status` will read as paid/settled for money that was only assumed, not confirmed; every auto-row is tagged and logged to `activity_log` (`CREATE_LOAN_PAYMENT`, `details.auto: true`) and shows its origin in the loan detail payment history (notes + `payment_method: "AUTO"`) precisely so a real miss can be found and reversed through the normal reversal endpoint — there is no automated un-settling. `BOUNCED` installments are deliberately excluded (that `manual_status` already means a mandate is *known* to have failed, so auto-paying over it would hide a confirmed problem). A `loan_emi_auto_settled` notification fires per auto-settled installment so admins still have visibility without needing to act.

## Maintenance mode and push notifications

`system_settings` (`sql/19`) is a singleton row (`maintenance_mode`, `maintenance_message`) with no dedicated write route in this codebase — it's flipped by hand in Supabase, and `GET /api/system/maintenance-stream` (no auth, must work pre-login) is an SSE stream polling it every second so clients react without reloading. `GET /api/system/app-version` is likewise unauthenticated, backing the minimum-app-version gate mentioned under auth architecture.

`device_push_tokens` (`sql/21`) stores one FCM token per `(user_id, token)` pair with a `platform`. `POST /api/notifications/register-device` (any logged-in role) reassigns a token away from any other user before upserting it for the caller, so a forced logout on shared/reused devices can't leave push notifications going to the wrong account; `DELETE ?token=` unregisters the caller's own token on sign-out.

**The website on a phone's home screen** gets the same push over the browsers' Web Push standard ([0046](../../docs/decisions/0046-push-on-the-home-screen-website.md)): platform `web` rows in the same table (`sql/58`), whose `token` is the browser's subscription as JSON. Any code that sends push must split the rows by platform. The browser side is `src/lib/phonePush.ts` and `public/sw.js`; the senders are `src/lib/webPush.ts` and, for the daily jobs, `scripts/lib/webPush.js` (keep the two alike). Without the `WEB_PUSH_…` settings nothing is offered or sent. An alert that goes to `admin` must name `superadmin` too.

## Error tracking (Sentry)

- `@sentry/nextjs` is initialized via `instrumentation.ts` (server/edge) and `instrumentation-client.ts` (browser), sharing options from `src/lib/sentry/options.ts`. `next.config.ts` is wrapped with `withSentryConfig` for source-map upload.
- **PII-safe by design**: `sendDefaultPii: false` plus a `beforeSend` scrubber strip cookies, auth headers, and request bodies before events leave the process — mirroring the no-PII contract in `src/lib/logger.ts`. User context attached via `src/lib/sentry/setUser.ts` is **id + role only**, never email.
- Capture happens at the app's existing error funnels rather than scattered call sites: the generic-500 branch of `handleApiError` (`src/lib/apiResponse.ts`, skips the expected `UNAUTHORIZED`/`FORBIDDEN`/`MAINTENANCE` cases) and the `error.tsx` / `admin/error.tsx` / `global-error.tsx` boundaries.
- Required env vars (see `.env.local`): `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ENVIRONMENT` / `NEXT_PUBLIC_SENTRY_ENVIRONMENT`. `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` are build-time only (source-map upload) — the build succeeds without them, just with unminified stack traces missing in Sentry.
- The Sentry tunnel route (`/monitoring`, set via `tunnelRoute` in `next.config.ts`) is listed in `MAINTENANCE_EXEMPT_PATHS` (`src/utils/supabase/middleware.ts`) so client error reports aren't blocked during maintenance mode.

**The background file** (`public/sw.js`, made of `openingLogo.js` and `opening.js`) also draws the logo while the iPhone home-screen app opens, and "No internet" when a page can't be reached ([0050](../../docs/decisions/0050-the-phone-draws-its-own-opening-screen.md)). It keeps no page; don't add a cache. Register it only through `registerBackgroundFile()`, and keep all three files in `MAINTENANCE_EXEMPT_PATHS`. Test a change to it in the iPhone simulator's home-screen app: a desktop browser does not show its faults.

**What a push message may say.** `{ title, body, linkPath, kind, tag, buttons, actionPath, silent, notificationId }`. `public/sw.js` turns `kind` (`late`, `due`, `trip`, `paid`; anything else the logo) and `buttons` (`emi`, `paper`, `list`) into its own icons and words, and passes every link through `safePath`: never send it an address or a label. `tag` is one per thing (`emi-<id>`, `paper-<vehicle>-<key>`, `trip-<id>`, `vehicle-<id>`). A button opens a page; it never does the job.

**Each person's choices** are in `notification_settings` (`sql/60`; `GET`/`PUT /api/notifications/settings`, office roles, own row). A missing table means the defaults; an unreadable one means no amounts. They apply to website phones only. `notifyRoles` is for what somebody did ("What others did", off by default): it saves the row for everyone in the roles whatever they chose. Pass `bodyWithoutAmounts` when the body has rupees in it.
