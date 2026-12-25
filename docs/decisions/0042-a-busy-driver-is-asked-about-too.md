# 0042 — A driver already on a trip those days: ask, together with the vehicle

- **Status:** Accepted (extends [0038](0038-double-booking-asks-first.md))
- **Date:** 2026-12-25
- **Area:** trips (`POST` and `PUT /api/trip-bookings`), web and phone

## Situation

0038 asks before a vehicle is booked twice. A driver could still be put on two trips the same day without a word. With both checked, one booking can have two trips in the way, and "Book anyway" could agree to one the person never saw.

## Options considered

1. **Ask about the vehicle, then the driver.** Two questions in a row for one booking.
2. **Let `allow_double_booking: true` cover drivers as well.** A client written for vehicles would accept a driver clash it never showed, and so would a trip booked while the question was open.
3. **Check both at once, and send back which trips were seen.**

## Decision

Option 3. One query finds the trips of the vehicle or the driver, by the day rules of 0038. Each trip comes once in `clashes`, with `busy`: `vehicle`, `driver` or `both`.

- The code is `DRIVER_ALREADY_BOOKED` when only the driver is busy. If the vehicle is busy too it stays `VEHICLE_ALREADY_BOOKED`, so a client that knows only that code still works.
- "Book anyway" sends `allow_double_booking: true` and `seen_clashes`, the `id` and `busy` of each trip on screen. A trip that isn't in it is asked about again.
- Without `seen_clashes`, `allow_double_booking: true` covers vehicles only, as before.
- An edit asks only about what it changes: a new driver asks about the driver, new days ask about both.
- "Choose another" clears whichever is busy. With both busy it clears both and opens the vehicle list first.
- Every trip in the way is sent, not the first five as before: a sixth could not have been seen.

## Consequences

- The mobile app shows the server's sentence for a busy driver too, and can't book over it yet (as in 0038).
- Two people saving in the same second can still both pass, as in 0038.
- The driver list on a phone already marks who is busy; choosing one of them now also asks. The list may be minutes old, the check is not.
- Closing a trip or recording a finished one still doesn't ask.

## Where it shows up

`src/app/api/trip-bookings/trip-clash.utils.ts` · `src/components/bookingClash/` · `src/components/tripBookingModal/` · `src/components/assignDriverSheet/` · `test/app/api/trip-bookings/route.test.ts` · `e2e/features/trips/booking-clash.spec.ts`
