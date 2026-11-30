# 0023 — Dropdown lists live in the store, refreshed when they change

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** Web client (`src/store/createListSlice.ts`, `src/store/lists.ts`, `src/store/lookupsSlice.ts`, `src/hooks/useStoredList.ts`)

## Situation

Forms loaded their dropdown lists every time they opened. Add Client loaded bank accounts, client types and (for an individual) firms and people on each open; the firms-and-people list was loaded by five screens, and bank accounts, lenders, drivers, vendors and part names by two each. The user asked for each list to be loaded once, by whichever screen opens first, kept in the store, and replaced whenever someone adds, edits or deletes a record in it.

## Options considered

1. **Load the lists in each page and pass them to its dialogs.** Rejected: the page would still load them on every visit, and the same list would be loaded by several pages.
2. **One hand-written slice per list, copying `vehiclesSlice`.** Rejected: ten copies of the same loading and freshness rules, each needing the same fixes.
3. **One slice holding every list under a key.** Rejected: loose types (every list's items look alike to the store) and one mixed bag of actions in Redux DevTools.
4. **A separate slice for each list, built by one function.** Chosen.

## Decision

- `createListSlice(name, url)` builds a slice with `load`, `clear`, `add` and `select`. The rules are the vehicles rules (0017), now written once: load only when missing, older than 10 minutes, failed, or forced; two screens asking at once share one call; a load overtaken by a clear is dropped. Vehicles now use it too, with the same exports.
- `src/store/lists.ts` declares the lists: firms and people, bank accounts, lenders (both kinds; a form filters the kind), drivers (inactive included; a form filters), technicians, specialisations, vendors and part names. Dropdown options (`lookup_options`) have one slice keyed by category, with the same rules.
- Screens read them with `useStoredList(list, { filter })` or, for dropdown options, `LookupSelect` (`useLookupOptions`).
- **Keeping them current.** A form that saves a record updates the store itself: a new record is added to the list, and an edit clears the list so it loads again (EntityModal, BankAccountModal, LenderModal, AddDriverModal, AddVendorModal, AddTechnicianModal, the part-name adds, LookupSelect). Deleting or switching a record off on its page clears the list (Drivers, Technicians, Firms & Owners, Bank Accounts, Settings → Dropdown Lists). Changes by others or the mobile app show within 10 minutes. Signing out clears every list.
- The dashboard loads the lists early, but only those the role may read: drivers for admin and staff; firms and people, bank accounts and lenders for admins (the server refuses the money lists to staff).

## Consequences

- Opening a form again makes no list calls; the first form after sign-in, a refresh or 10 minutes still loads.
- A list page (Drivers, Bank Accounts, …) keeps its own paged request, as Vehicles does.
- **Not stored:** repair issues (one screen reads them and the route answers a grouped object, not a list), and the vehicle-owner list, which keeps its own cache and is cleared by Firms & Owners.
- A screen that writes one of these records must add to or clear its list. A new writer that forgets leaves dropdowns stale for up to 10 minutes.
- Lists are capped by their routes: 200 drivers or technicians, 100 vendors or part names.
