# 0035 — A driver has their own phone Home and bar, showing the fleet and not the person

- **Status:** Superseded in part by [0040](0040-driver-logins-show-their-own-things.md): on the web Home now shows the driver's own days. The bar, the big button and no bell stand.
- **Date:** 2026-12-23
- **Area:** phone Home and bottom bar, driver role (web and app)

## Situation

A driver saw the office Home with almost everything removed: one figure, one quick action, a "+" that opened a list of one, and a bell that never rang. The design canvas has a Home of its own for them, in two versions: one for now, and one marked "later" that shows the person's own attendance.

## Options considered

1. **Build the "own login" version.** What a driver would like most, but a login is not tied to a driver record, so the server cannot know whose attendance to show. It needs a new column, a screen for the office to make the link, and new rules for what is hidden. The canvas records the choice: "designed now, access given later".
2. **Build the version for now.** Only what the server already gives a driver.

## Decision

Option 2. Home is the date, "Hi" and the first name, one big **Add diesel fill** button, the month's diesel for all vehicles, and Attendance, which opens the month for everyone. The bar is Home, Attendance, Diesel, More. There is no "+", because its only entry is the big button, and no bell, because the server notifies only the office.

The Diesel tab opens the list, not the add form as on the canvas: the form is one tap away on both Home and the list, and a tab that opened it would leave the list only under More.

## What it costs

- Every driver still sees every driver's fills and attendance. That ends only with the "own login" version.
- If the server ever notifies drivers, Home needs a bell again.
- The app has no bottom bar yet, so there the diesel card opens the list and the menu button stays.

## Where it shows up

`src/components/mobileDashboard/driverHome.tsx` · `src/components/layout/mobileBottomNav/` · `../mobile_sslogistics/lib/features/dashboard/widgets/driver_home.dart` · [phone Home](../features/phone-home.md)
