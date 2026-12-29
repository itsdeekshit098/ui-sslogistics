# Trips

_Bookings checked against the code on 2026-12-25. Of closing a trip and recording a finished one, only the money and the costs are described here so far._

## 1. Purpose

Trips customers have booked, with their dates, vehicle, driver and money, from booking to closing.

## 2. Who can do what

| | Admin / superadmin | Staff | Driver |
|---|---|---|---|
| Open Trips, see the list | Yes | Yes | No |
| Add a booking (and book anyway) | Yes | Yes | No, 403 |
| Close a trip, record a finished one | Yes | Yes | No |
| Edit, cancel, delete a booking | Yes | No, 403 | No, 403 |

## 3. The booking form

The desktop list and pop-ups are described in [desktop-pages.md](desktop-pages.md#trips).

One dialog on desktop, a sheet in sections on a phone: customer, route, dates, vehicle and driver ("Assign now", which can wait), price, notes. While editing, emptying the phone number or the notes clears them.

**Dates on a phone.** One field, "Trip dates", for a booking and for a finished trip. It opens one calendar: tap the first day, then the last. One tap is a one-day trip. It then reads "Sat 12 – Mon 14 Dec" with "3 days" under it. Desktop keeps two date fields.

**Money received, when closing a booking.** "Balance received now" starts empty, with "Received in full, ₹45,000" under it, which fills in the price less the advance. It starts at 0 only when the advance already covers the price. No profit or loss is shown until the money and the needed costs are in. Every amount box shows commas as it is typed.

**Costs, when closing a trip or recording a finished one.** Diesel and Driver are always there and must be filled in. "Add a cost" adds a line for anything else, with a name, an amount and an × that removes it. On a phone the three share one line and the × ends level with the fields above.

**Assigning a driver on a phone.** "Assign a driver" on a trip, and "Assign" on Home, open the active drivers in two groups: "Free then", and "On another trip" with that trip's days and route in amber. A driver in the second group can still be chosen; saving then asks first, as in section 4. "Assign driver" saves the driver and nothing else. If the check fails the list says so and offers "Try again". Staff have no button, because only admins edit bookings.

**Assigning a vehicle on a phone.** "Assign a vehicle" on a trip with a driver, and "Assign" beside the vehicle on the trip's own sheet, open the same kind of list with the vehicles of the booked type. One in maintenance, or with fewer seats than booked, says so in amber, comes after the ready ones and can still be chosen. On desktop "Assign" opens the booking form. A trip already on the road without a driver says "Assign one now", and one that has ended "None was recorded".

**Cancelling.** On a phone, "Cancel this booking" at the foot of a trip shows the route, the days, the customer, the vehicle and the driver, says it moves to Cancelled in the trip filters, then offers "Keep it" and "Cancel booking". With an advance it adds: "You received ₹5,000 as advance. Cancelling does not return it. Settle that with the customer."

## 4. A vehicle or driver that is already booked

1. The person saves a booking, new or edited, with a vehicle or a driver on it, or assigns either from the phone's lists.
2. If either has another trip on any of those days, a question opens and nothing is saved yet. It is titled "TS 08 UA 7733 is booked", "Ravi Teja is on another trip" or "Vehicle and driver are busy", and shows each trip in the way: route, days, customer, and the driver or vehicle on it. When the two are on different trips, each trip is under the plate or the driver's name; one trip with both is shown once.
3. **Choose another** goes back with only the busy one cleared and its list open (both cleared, vehicle first, when both are busy). **Book anyway** saves it. × goes back with nothing changed.

## 5. Rules the user can notice

- The first and last day both count: a trip ending on the 14th is in the way of one starting on the 14th.
- Cancelled trips are never in the way. Finished ones are.
- An edit asks only about what changed: a new driver asks about the driver, new days ask about both.
- "Book anyway" agrees only to the trips on screen. If another was booked in the meantime, it asks again.
- A booking with neither vehicle nor driver never asks. Closing a trip or recording a finished one never asks.

## 6. Where it lives

`src/components/tripBookingsPage/`, `tripBookingModal/`, `bookingClash/`, `completedTripModal/` · `src/app/api/trip-bookings/` · tests in `test/app/api/trip-bookings/` and `e2e/features/trips/`

## 7. Why it works this way

[0038](../decisions/0038-double-booking-asks-first.md), [0042](../decisions/0042-a-busy-driver-is-asked-about-too.md), [0020](../decisions/0020-completed-trips-and-service-dates.md)

## 8. Not built

"Book anyway" in the mobile app: it shows the refusal, and the person has to pick another vehicle, driver or other days.
