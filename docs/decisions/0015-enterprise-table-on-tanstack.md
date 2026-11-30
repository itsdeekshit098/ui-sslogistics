# 0015 — EnterpriseTable: a new grid on TanStack Table, beside DataTable

- **Status:** Accepted
- **Date:** 2026-11-22
- **Area:** UI (`src/ui/patterns/enterpriseTable/`), `package.json`

## Situation

`DataTable` is a good everyday list (sorting, row actions, phone cards) but it has no selection, expansion, pinned columns, resizing, column visibility, footer, paging or editing, and it cannot grow them without becoming a different component. A feature-rich table built on TanStack Table was referenced from elsewhere; we wanted that level of capability in our own library and look.

## Options considered

1. **Add the features to `DataTable` as opt-in props.** Rejected: 14 screens depend on it and on its phone card layout; every new prop is risk for them.
2. **Use a ready-made web-component table from another design system.** Rejected: it is styled by that system, not ours, and would put a second design system on every screen that uses it.
3. **Hand-write the state logic** (sorting, selection, expansion, sizing, pinning, filtering, paging). Rejected: all of it is easy to get subtly wrong, and TanStack has already solved it.
4. **A new component on TanStack Table's headless engine, with our own markup and styles.** Chosen.

## Decision

- `EnterpriseTable` sits beside `DataTable`; neither changes. Screens move to it one at a time, when they need what it adds.
- `@tanstack/react-table` v8 does the state (sorting, filtering, selection, expansion, pinning offsets, sizing, paging). v8 rather than the newer v9 because it is the long-settled, widely documented API. We render every element and style it from tokens in `@layer ui`.
- Rules we chose where the engine has options: the first click on any column sorts **ascending** (TanStack defaults to descending for numbers); empty values sort **last in both directions**; a column has a real pixel width (so pinned columns can stick at the right offset and be resized); sticky cells use **opaque** tints (a translucent hover colour let scrolling cells show through a pinned column).
- Accessibility is part of the component, not an add-on: ARIA grid roles and counts, `aria-sort`, `aria-selected`, `aria-expanded`, roving focus with arrow keys, Home/End, Space, Enter and F2, keyboard alternatives to every drag (Alt + arrows on a row handle or a header, arrow keys on a resize handle), and a live region for moves.
- On a phone the caller's pinned columns are not pinned (they would fill the screen); only the select and expand columns the table adds stay.

## Consequences

- **Costs.** One new runtime dependency (about 15 kB gzipped). A large component (about 1,600 lines with parts and styles) and about 70 tests to own. Selection across pages in server mode only knows the rows it has loaded (the selected ids are kept, the records are not). Reordering rows only reports `from` and `to`; the caller reorders its own data.
- **Easy now.** A new working table (diesel records, trips, salaries) can get selection, bulk actions and server paging without a new component.
- **Not done.** Header groups and virtualised rows (thousands of rows on one page) are not built. [0016](0016-list-screens-move-to-enterprise-table.md) later added phone cards and row actions and moved the list screens over. `components/table` (the older, unused table parts) still exists and could be deleted.
