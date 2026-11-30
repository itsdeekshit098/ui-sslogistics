# 0025 — The activity log is for admins only

- **Status:** Accepted
- **Date:** 2026-11-30
- **Area:** activity log (`routePermissions.ts`, `api/activity-log`, Flutter drawer, tiles and router)

## Situation

Staff are kept out of loans, fundings, clients and salaries, but could read the activity log, whose entries record those amounts and bank account numbers.

## Options considered

1. **Hide only the money entries from staff.** Keeps the log useful to them, but every new action would need classifying.
2. **No activity log for staff.** Chosen by the owner.

## Decision

The page, the API and the app's screen are for admins and super admins. Clearing stays super admin only.

## Consequences

- Staff lose sight of non-money history too.

## Where it shows up

`test/app/api/activity-log/route.test.ts`, [features/activity-log.md](../features/activity-log.md).
