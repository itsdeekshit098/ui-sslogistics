# 0036 — More on a phone has its own groups: Vehicles, People, Money, Admin

- **Status:** Accepted
- **Date:** 2026-12-23
- **Area:** phone More screen (web), module colours on a phone

## Situation

More copied the desktop sidebar: Operations, Money, Admin. Operations held eight or nine tiles of different kinds, so finding one meant reading them all. Repairs was red and Warranty yellow, the colours that everywhere else mean "a problem" and "due soon".

## Options considered

1. **Keep one grouping for both.** One list to maintain, but the sidebar is a long labelled column and More is a grid of small tiles. What reads well in one does not in the other, and the sidebar was not to change.
2. **Groups of their own on the phone.** Four short groups by what the page is about.

## Decision

Option 2: Vehicles (All vehicles, Diesel, Repairs, Warranty), People (Drivers, Attendance, Salaries, Mechanics), Money (Loans, Clients, Firms, Banks), Admin (Activity, Sessions, Settings). Trips is left out only for a role that has the Trips tab. Repairs and Warranty are violet on a phone; red and yellow are kept for problems and things due.

## Consequences

- A module now has a place in two lists. A new page is added to `navSections` (sidebar) **and** `PHONE_GROUPS`, or it will not be on More.
- Which roles see a tile still comes from one place, `canRoleAccessPage`.
- The `accent` colour in `navConfig.ts` (desktop) is separate from `tone` (phone) and did not change.

## Where it shows up

`src/components/layout/navConfig.ts` (`phoneNavSections`) · `src/components/layout/mobileDrawer/` · `test/components/layout/phoneNav.test.ts` · [phone Home](../features/phone-home.md)
