"use client";

import { useMemo, type ReactNode } from "react";
import { EmptyState } from "../emptyState";
import type { ColumnDef, DataTableProps } from "../dataTable/dataTable.types";
import { EnterpriseTable } from "./enterpriseTable";
import type { EnterpriseColumn, EnterpriseTableProps, SortingState } from "./enterpriseTable.types";

/** A `DataTable` column that can also be pinned to a side. */
export type ListColumn<TData> = ColumnDef<TData> & {
  /** Keep the column in view while the table scrolls sideways. Give it a `width` and pass `enterprise={{ fit: false }}`. Not applied on phones. */
  pin?: "left" | "right";
};

export interface ListTableProps<TData> extends DataTableProps<TData> {
  columns: ListColumn<TData>[];
  /** The table's accessible name. */
  caption: string;
  /** Any other `EnterpriseTable` prop (selection, pagination, expansion, …), applied last. */
  enterprise?: Partial<EnterpriseTableProps<TData>>;
}

/** A pixel width from a number or a `px` / `rem` length; anything else (%, auto) is left to the table's default. */
function toPixels(value: string | number | undefined): number | undefined {
  if (typeof value === "number") return value;
  if (!value) return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|rem)$/.exec(value.trim());
  if (!match) return undefined;
  return Math.round(Number(match[1]) * (match[2] === "rem" ? 16 : 1));
}

const DATE = /^\d{1,2} [A-Z][a-z]{2,3}( \d{4})?$/;

/** "20 Dec 2026" on its own in a cell never breaks across two lines. */
const keepDateWhole = (cell: ReactNode): ReactNode => (typeof cell === "string" && DATE.test(cell) ? cell.replace(/ /g, "\u00a0") : cell);

/**
 * `DataTable`'s props on the `EnterpriseTable` engine: a drop-in for the
 * list screens that already describe their columns the `DataTable` way
 * (`key`, `header`, `cell(row, index)`, `mobile` roles, `rowActions`,
 * `mobileCard`). Use it to move a screen over without rewriting its columns,
 * and pass `enterprise` for what only the grid offers.
 */
export function ListTable<TData>({
  columns,
  data,
  rowKey,
  loading,
  emptyMessage = "No records found.",
  emptyNode,
  sortState,
  onSort,
  onRowClick,
  rowCss,
  rowActions,
  actionsLabel,
  showActions = true,
  className,
  striped,
  dense,
  stickyHeader,
  maxHeight,
  mobileLayout,
  mobileCard,
  caption,
  enterprise,
}: ListTableProps<TData>) {
  const gridColumns = useMemo<EnterpriseColumn<TData>[]>(
    () =>
      columns.map((col) => ({
        id: col.key,
        header: col.header,
        align: col.align,
        size: toPixels(col.width),
        minSize: toPixels(col.minWidth),
        maxSize: toPixels(col.maxWidth),
        sortable: Boolean(col.sortable && onSort),
        description: col.tooltip,
        css: col.css,
        mobile: col.mobile,
        pin: col.pin,
        cell: ({ row, rowIndex }) => keepDateWhole(col.cell(row, rowIndex)),
      })),
    [columns, onSort],
  );

  const sorting: SortingState | undefined = onSort ? (sortState ? [{ id: sortState.key, desc: sortState.direction === "desc" }] : []) : undefined;

  return (
    <EnterpriseTable<TData>
      caption={caption}
      data={data}
      columns={gridColumns}
      getRowId={(row) => String(rowKey(row))}
      loading={loading}
      empty={emptyNode ?? <EmptyState title={emptyMessage} />}
      sorting={sorting}
      manualSorting={Boolean(onSort)}
      onSortingChange={(next) => {
        const first = next[0];
        if (first && onSort) onSort(first.id, first.desc ? "desc" : "asc");
      }}
      onRowClick={onRowClick}
      rowCss={rowCss}
      rowActions={showActions ? rowActions : undefined}
      actionsLabel={actionsLabel}
      className={className}
      striped={striped}
      dense={dense}
      stickyHeader={stickyHeader || maxHeight !== undefined}
      height={maxHeight}
      mobileLayout={mobileLayout}
      mobileCard={mobileCard}
      columnMenu={false}
      fit
      {...enterprise}
    />
  );
}
