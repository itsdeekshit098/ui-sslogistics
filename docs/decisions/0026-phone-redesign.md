# 0026 — Phones get their own design: a bottom bar, one-card lists, and counts on Home

- **Status:** Accepted
- **Date:** 2026-12-05
- **Area:** every phone screen (below 768px) on the web; the Flutter app next. `src/components/layout/mobileBottomNav/`, `mobileDrawer/` (the Menu screen), `mobileTopBar/`, `mobileDashboard/`, `src/components/phoneList/`, `src/components/phoneDetail/`, the `*Phone` views beside each page.

## Situation

The web phone layout copied the Flutter app: a navy drawer opened from a menu button, a card per record, desktop forms squeezed into sheets. Lists of 30–40 drivers or loans took several screens, actions hid behind small "⋯" buttons, and the things that needed doing (an overdue EMI, an unmarked day) were only visible inside each module. A full set of phone screens was designed and approved on 4 Dec 2026.

## Options considered

1. **Keep mirroring the Flutter app** — rejected: it carried the same problems, and the app was going to change anyway.
2. **Restyle the existing phone cards in place** — rejected: the problems were layout (a card per record, the drawer, tables in sheets), not colour.
3. **Build the approved design on the web first, then the app** — chosen. Screens first; the server features some designs assume (diesel filled in when a trip closes, free/busy vehicles, recent customers and places, a counts endpoint) come later.

## Decision

On a phone: a bottom bar (Home, Trips, Attendance, Diesel, Menu) with the rest on a Menu screen; a top bar with the page's main action; lists as one card of rows that open their actions when tapped; record pages with a head, two-column tiles and tabs; forms grouped into sections with short labels. Home stays the module tiles, but a tile and its bottom-bar tab may show a red count of what is waiting there — the user chose this over the earlier "tiles only, no counts" rule.

## Consequences

- Each screen that changed has a phone-only branch (`useIsMobile()`), so desktop pixels stay the same; the desktop screenshots are checked after every change.
- Labels on phone differ from desktop in places ("Add" vs "Add Technician", "Record EMI payment" vs "Mark EMI Paid"); e2e tests that run at 390px use the phone wording.
- Deliberate gaps until the server catches up: no Active/Inactive split on Drivers (needs counts), Repairs "Spent" covers the current filter not the month, no diesel auto-fill or free/busy vehicles in the trip forms, no recent-customer chips, New loan is one form rather than three steps, the login screen keeps the company logo.
- The Flutter app must get the same design; until then the two differ.

## Where it shows up

[phone-layout rule](../../.claude/rules/phone-layout.md), [CHANGELOG](../CHANGELOG.md), the feature pages in [features/](../features/README.md).
