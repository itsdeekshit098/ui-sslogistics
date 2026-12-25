# 0037 — Staff may save a paper's dates, and nothing else about a vehicle

- **Status:** Accepted
- **Date:** 2026-12-23
- **Area:** vehicles, papers (`PUT /api/vehicles`), web and phone

## Situation

Staff could upload, replace and delete a vehicle's papers, and were shown "Renew" on Home, the vehicle page and the paper sheet. The dates, though, are saved by `PUT /api/vehicles`, which was admin only. A staff renewal stored the new file, answered "Forbidden" for the dates and left the vehicle showing its old end date.

## Options considered

1. **Hide renewing from staff.** Safe, but takes away work they already do and leaves papers expired until an admin gets to them. It would also mean closing the file upload to them.
2. **Open the whole vehicle update to staff.** Finishes the renewal, and also lets them change the number, owner and status, which are kept for admins.
3. **Let staff save the dates only.**

## Decision

Option 3. For staff, `PUT /api/vehicles` accepts `id` and the papers' dates. Any other field in the request refuses all of it with 403. Drivers are still refused.

## Consequences

- A wrong date typed by staff can hide an expired paper. Every change is in the activity log with the name of whoever made it, and admins are notified.
- The dates staff may save come from the shared list of dated papers ([0039](0039-every-paper-but-the-rc-has-dates.md)), so a paper added there is open to staff too.

## Where it shows up

`src/app/api/vehicles/route.ts` (PUT) · `changesOnlyPaperDates` in `src/app/api/vehicles/vehicles.utils.ts` · `test/app/api/vehicles/route.test.ts`
