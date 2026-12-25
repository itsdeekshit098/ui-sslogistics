# 0038 — A vehicle already on a trip those days: ask, don't refuse

- **Status:** Accepted; [0042](0042-a-busy-driver-is-asked-about-too.md) does the same for a driver
- **Date:** 2026-12-23
- **Area:** trips (`POST` and `PUT /api/trip-bookings`), web and phone

## Situation

Nothing stopped one vehicle being booked for two trips on the same days. It was found out on the morning of the trip.

## Options considered

1. **Refuse it.** Simple, but a vehicle can do two short trips in one day, and a booking has dates, not times.
2. **Warn in the form, from the list on screen.** The list is one page and may be stale.
3. **Let the server check and ask.** It shows the trip in the way; the person picks another vehicle or books anyway.

## Decision

Option 3. The server answers 409 `VEHICLE_ALREADY_BOOKED` with the trips in `clashes`, and saves when the same request comes back with `allow_double_booking: true`.

- Days are compared whole, first and last included. A trip with no end date is one day.
- Cancelled trips and the booking being edited don't count. Finished trips do: the vehicle was out.
- An edit asks only when it changes the vehicle or the days. Otherwise a trip booked twice on purpose would ask again for every new phone number.
- The activity log keeps the ids of the trips it was booked over (`double_booked_with`).

## Consequences

- The mobile app has no "Book anyway" yet. It shows the server's sentence, which names the vehicle, route and days, and that booking can't be saved from the app until it sends the flag.
- Two people booking the same vehicle in the same second can both pass the check. A database rule would forbid double bookings outright, so this is accepted.
- Recording a trip that has already run, or closing one, doesn't ask: it states what happened.

## Where it shows up

`src/app/api/trip-bookings/trip-clash.utils.ts` · `src/components/bookingClash/` · `src/components/tripBookingModal/` · `test/app/api/trip-bookings/route.test.ts` · `e2e/features/trips/booking-clash.spec.ts`
