# 0016 — List screens move to EnterpriseTable through ListTable

- **Status:** Accepted
- **Date:** 2026-11-22
- **Area:** UI (`src/ui/patterns/enterpriseTable/`), 13 list screens

## Situation

[0015](0015-enterprise-table-on-tanstack.md) built `EnterpriseTable` beside `DataTable` and moved no screen. Two things stopped a move: on a phone `EnterpriseTable` only scrolled sideways (the screens mirror the Flutter app's cards), and it had no row-actions column. Rewriting the columns of 16 tables (`key`/`cell(row, index)` to `id`/`cell({ row })`) by hand was the other cost.

## Options considered

1. **Rewrite every screen's columns in the grid's own shape.** Rejected for now: hundreds of column edits for no change in what a person sees, and each one a chance to break a test id.
2. **Leave the screens on `DataTable`.** Rejected: two tables doing the same job forever, with the better one unused.
3. **Teach `EnterpriseTable` the phone cards and row actions, and add `ListTable`, which takes `DataTable`'s props and runs them on the grid.** Chosen.

## Decision

- `EnterpriseTable` gets `rowActions` (a pinned right-hand column on desktop, the "⋯" sheet on a phone), `mobile` roles on columns, `mobileCard` and `mobileLayout`. The phone cards are `DataTable`'s own card component, so they look and behave the same.
- Cards are used on a phone only for a plain list. A table that selects, expands, reorders rows or edits cells keeps its grid on a phone, because cards cannot show those.
- `ListTable` maps `DataTable`'s props (`key`, `header`, `cell(row, index)`, `width`, `mobile`, `rowActions`, `sortState`/`onSort`, `emptyMessage`…) onto `EnterpriseTable`. Sorting stays the parent's (`manualSorting`); a column is sortable only when the screen passes `onSort`. `enterprise={{ … }}` passes anything only the grid has.
- Moved: vehicles, diesel records, trip sheets, repair records, firms and owners, external trips, trip bookings, technicians, warranty, clients, loans (loans, borrowed and lent fundings), bank accounts, drivers.
- Not moved: the loan, funding and client ledgers (timeline on a phone, short and read-only), attendance, salaries and sessions. They gain nothing from the grid.

## Consequences

- **Costs.** Desktop tables look different (the grid's header, cell padding, hover and pinned actions column). Phone screens are unchanged. Columns now have a pixel width (default 160, stretched to fill the screen) instead of fitting their content. A phone card has no header sort or filter; screens already filter from their own toolbar.
- **Easy now.** Any of these screens can add selection, bulk actions, resizing or server paging with one `enterprise` prop.
- **Not done.** `DataTable` is still used by the ledgers and the gallery; `components/table` remains unused. Screens still describe columns the `DataTable` way; a native rewrite is optional.
