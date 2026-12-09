# 0032 — Phone search opens one list already searched; no search across every module yet

- **Status:** Accepted
- **Date:** 2026-12-08
- **Area:** `src/components/searchPage/`, `/admin/search`; the list pages that read `?search=` (Trips, Vehicles, Drivers, Clients, Loans).

## Situation

The design's Home has a search box, and its Search screen shows results from every module at once. No server route searches across modules; adding one is a separate piece of work the user has not asked for yet.

## Options considered

1. **A global search route now** — not done: it needs the user's yes first.
2. **Leave search off Home** — rejected: the design has it.
3. **Search opens one list, already searched** — chosen. The screen offers the lists the role can open (Trips, Vehicles, Drivers, Clients, Loans) as chips; Search opens that list with `?search=…`, using each list's own search.

## Decision

Home's search opens the Search screen, which hands off to one list's own search. There is no "Everywhere" chip.

## Consequences

- No new server code, and each list's existing rules (and roles) apply.
- A person must pick where to look. When a global search route is built, the Search screen gains "Everywhere" and grouped results as in the design.

## Where it shows up

`src/components/searchPage/`, `test/components/searchPage/searchPage.utils.test.ts`, the `initialSearch` lines in the list pages.
