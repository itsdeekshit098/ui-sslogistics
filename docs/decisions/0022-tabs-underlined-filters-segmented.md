# 0022 — Tabs are underlined; filters stay as buttons

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** UI library (`src/ui/components/tabs`), loans, fundings, clients, attendance, Firms & Owners, list settings, mobile app

## Situation

`Tabs` and `SegmentedControl` were drawn the same way (a grey track on desktop, chips on phones), so switching views looked like filtering a list. The Loans page showed one of each, one above the other. The mobile app already used underlined tab bars on its detail screens.

## Options considered

1. **Keep one shared look** — consistent shapes, but nothing says which control changes the view.
2. **A `variant` prop with both looks** — leaves each screen to choose, and the two drift again.
3. **Underline for tabs, buttons for filters** — the shape says what the control does.

## Decision

`Tabs` is underlined on every width; `SegmentedControl` is unchanged. Ideas for the tab bar's options (scroll buttons, link tabs, badges) are referenced from elsewhere. The All / Firms / People / External choice on Firms & Owners narrows one list, so it became a `SegmentedControl`.

## Consequences

- Phone web no longer shows tabs as chips; it matches the app's tab bar.
- A container that already draws a bottom line passes `divider={false}`.
- Link tabs and badge colours are in the component and the gallery; no screen uses them yet.

## Where it shows up

`src/ui/components/tabs/`, `test/ui/components/tabs.test.tsx`, `../mobile_sslogistics/lib/shared/widgets/count_tab.dart`, `.claude/rules/phone-layout.md`.

**Later (29 Nov 2026):** list filters moved off the page altogether, behind one Filters button and drawer (Loans, Clients, Firms & Owners; the app's Clients screen got a filter sheet), matching Trips and Vehicles. Firms & Owners no longer uses `SegmentedControl`. Attendance keeps its chips: they are a quick switch while marking.
