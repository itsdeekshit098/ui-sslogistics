# 0020 — Repair parts, completed trips and service dates

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** repairs, warranty, trips, vehicles

## Situation

Testing every module live found three behaviours that could have been intended or a gap. The owner answered all three.

## Decision

1. **Deleting a repair keeps its parts.** They stay on the Warranty page as stand-alone items, because the part and its warranty still exist. No code change.
2. **A completed trip can be edited.** The other option was to lock it (no edit, no delete). Correcting a wrong cost or amount used to mean deleting the trip and entering it again. Only admin and superadmin can edit; it stays completed and its total cost is added up again from the cost items.
3. **A "Last service date" cannot be in the future**, in the web app, the server and the mobile app. The mobile picker used to allow a year ahead. A future date already stored does not block other edits; only a new one is refused.

## What it costs

- A completed trip's figures can change after the fact. The activity log records each edit.
- Trips moved over from the old `external_trips` table keep their old values there; only the booking is updated. Nothing in the web or mobile app opens the old table's screen.
- The mobile app has its own Edit for completed trips, so a change to this form is made twice.

## Where it shows up

`src/app/api/trip-bookings/route.ts` · `src/components/completedTripModal/` · `src/app/api/vehicles/` · `../mobile_sslogistics/lib/features/vehicles/widgets/vehicle_form_sheet.dart` · `../mobile_sslogistics/lib/features/external_trips/widgets/external_trip_form_sheet.dart`
