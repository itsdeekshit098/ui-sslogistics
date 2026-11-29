# 0017 — The vehicle list lives in a Redux store

- **Status:** Accepted
- **Date:** 2026-11-24
- **Area:** Web client (`src/store/`, `src/hooks/useVehicles.ts`), `GET /api/vehicles/all`

## Situation

Nine screens needed the list of vehicles for a dropdown (diesel, new diesel entry, trip sheets, repair records, external trips, trip bookings, warranty, the loan form and the client deployment form). Each loaded it again every time it opened, and each in its own way: five asked `/api/vehicles` with no page size and got only the newest 50 vehicles, two asked for 500 and got the 200 cap, trip bookings looped page by page, and warranty sent a `fields=` parameter the server ignored. The fleet is about 50 vehicles and rarely changes.

## Options considered

1. **TanStack Query** (a server-data cache library). Tried and taken out again: the user found it confusing, and their company uses Redux, so Redux is the skill worth practising.
2. **A cache of saved responses for every vehicle request, the Vehicles page included.** Rejected: the Vehicles page needs filters, paging, stats and full rows, and is where people go to see the current state.
3. **One slim "all vehicles" endpoint, kept in a Redux store that every dropdown reads.** Chosen.

## Decision

- `GET /api/vehicles/all` returns every vehicle with only the columns a picker needs, sorted by number, at most 200 (`MAX_VEHICLES`, the same cap as the list's page size).
- `src/store/vehiclesSlice.ts` holds the list. `loadVehicles()` calls the API only when the store has no list, the list is older than 10 minutes (`VEHICLES_STALE_MS`, because other users and the mobile app edit vehicles too), or it is forced; two screens asking at once share one call.
- Screens use `useVehicles()`. The dashboard calls `loadVehicles()` early so the dropdowns open without waiting, but a screen reached any other way (a refresh, a bookmark, a notification link) loads it itself.
- Adding, editing or deleting a vehicle, or saving its document dates, on the Vehicles page calls `clearVehicles()`, so every dropdown loads the change. `StoreProvider` (in the admin layout) clears the store when the signed-in user changes or signs out.
- The Vehicles page keeps its own paged request. The dashboard's two "expiring" counts stay as they are, because the mobile dashboard makes the same two reads.

## Consequences

- **Costs.** Two new dependencies (`@reduxjs/toolkit`, `react-redux`). A change made by someone else, or in the mobile app, can take up to 10 minutes to show in a dropdown. With more than 200 vehicles the dropdowns would miss some; the endpoint logs a warning when it hits the cap.
- **Easy now.** Another screen that needs vehicles calls `useVehicles()`. Other rarely-changing lists (drivers, owners) can get a slice the same way.
- **Not done.** The Vehicles page still loads on every visit. `useVehicleOwners` keeps its own small cache.
- **Since:** the same rules now cover the other dropdown lists, and vehicles are built by the shared `createListSlice` ([0023](0023-dropdown-lists-in-the-store.md)).
