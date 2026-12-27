# 0045 — Marking a repair fixed asks where the vehicle is

- **Status:** Accepted
- **Date:** 2026-12-27
- **Area:** repairs and vehicles, on the website from 768px wide

## Situation

A repair never touches a vehicle's status, on purpose: a bus can run with a small fault, and one can stand still with no repair open. The cost was that vehicles stayed marked Maintenance long after their repair was done, because nobody remembered to change them.

## Options considered

1. **Set Active when the last open repair closes.** No extra step, but it says a vehicle is running when nobody has said so.
2. **Leave it as it is.** The status keeps going stale.
3. **Ask the person who marks the repair fixed.**

## Decision

Option 3. Nothing changes by itself.

- The question is asked only when the vehicle is marked Maintenance: **Back on the road** (sets Active) or **Still in maintenance** (no change). It starts on Back on the road.
- If the vehicle has another open repair, that repair is named and the question starts on Still in maintenance.
- If a paper has ended, the pop-up says so with a **Papers** button. It does not stop anyone.
- Only admins may change a vehicle's status or edit a repair, so staff are never asked. The server also refuses staff who try to mark a repair fixed, as it did before; that rule was not changed.
- The repair is saved first, then the status. If only the repair saves, the pop-up says exactly that, and **Try again** sends the status alone.
- The status change is its own route, `POST /api/vehicles/[id]/back-on-road`. It only moves Maintenance to Active, so a vehicle someone made Idle meanwhile stays Idle. The repair it names must be a fixed one of the same vehicle. It writes `VEHICLE_BACK_ON_ROAD` to the activity log.

## Consequences

- Closing a repair from its edit form asks the same question after saving.
- The phone website and the mobile app do not ask yet: the phone was not to change in this work.

## Where it shows up

`src/components/markFixedModal/` · `src/app/api/vehicles/[id]/back-on-road/` · Repairs, and a vehicle's page
