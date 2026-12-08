# 0031 — The phone bar is Home, Trips, "+", Attendance, More; Home is today's work from one summary call

- **Status:** Accepted
- **Date:** 2026-12-08
- **Area:** phone chrome and Home. `src/components/layout/mobileBottomNav/`, `createSheet/`, `mobileDrawer/` (More), `mobileTopBar/`, `src/components/mobileDashboard/`, `GET /api/home/summary`, `src/hooks/useHomeSummary.tsx`, `src/hooks/useOpenFromLink.ts`. Amends 0026.

## Situation

The new phone design replaces 0026's bar (Home, Trips, Attendance, Diesel, Menu) and its tile-only Home. People mostly add things (a fill, a trip, a repair) and check what is waiting; a Diesel tab and a Home of module tiles did neither well. Home's figures would have needed six to eight separate calls.

## Options considered

1. **Keep Diesel as a tab** — rejected: the design puts every "add" behind one raised "+", Diesel included.
2. **Home from the existing module calls** — rejected: six to eight requests per open, each with its own failure, and the Flutter app would repeat them.
3. **One `GET /api/home/summary`** — chosen (the user: "Yeah create one").

## Decision

- The bar is Home, Trips, a raised "+", Attendance and More. "+" opens Add new: eight forms, by role (admins all eight; staff no money and no attendance marking; drivers a diesel fill). Where a page can open its own form it is reached with `?new=…` (`useOpenFromLink`); the others go to the page that holds the form.
- Menu becomes More: the person, every module as tiles grouped as on the sidebar, install, theme, sign out, version.
- List pages have a large 26px title; record pages a back chevron and an 18px title.
- Home is a navy hero (greeting, search), Today figures, quick actions, Needs you today, Money (admins) and Coming up, all from `GET /api/home/summary`. The same summary gives the red counts on the bar and on More.
- The summary returns `null` (not 0) for a figure a role may not see. Salaries due is left out for now.

## Consequences

- One request draws Home and every count; the server owns every figure, and the Flutter app reads the same route (`home_summary_models.dart`).
- The counts refresh when the page changes, at most every 30 seconds, so a count can lag a little after work done elsewhere.
- "Trips to close" is the Trips screen's own rule (confirmed and started before today), so the two always agree.

## Where it shows up

`src/app/api/home/summary/`, `test/app/api/home/summary.test.ts`, `e2e/features/smoke/mobile-layout.spec.ts`, `../mobile_sslogistics/lib/features/dashboard/data/home_summary_models.dart`.
