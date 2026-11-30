import type {
  PlainTableBodyProps,
  PlainTableCellProps,
  PlainTableHeadProps,
  PlainTableHeaderCellProps,
  PlainTableProps,
  PlainTableRowProps,
} from "./plainTable.types";

/**
 * Table parts with no look, for a grid a caller draws itself (a sticky-column
 * attendance register). A table that looks like the rest of the app is `Table`
 * or `DataTable`.
 */
export function PlainTable(props: PlainTableProps) {
  return <table data-ui="plain-table" {...props} />;
}

export function PlainTableHead(props: PlainTableHeadProps) {
  return <thead data-ui="plain-table-head" {...props} />;
}

export function PlainTableBody(props: PlainTableBodyProps) {
  return <tbody data-ui="plain-table-body" {...props} />;
}

export function PlainTableRow(props: PlainTableRowProps) {
  return <tr data-ui="plain-table-row" {...props} />;
}

export function PlainTableHeaderCell(props: PlainTableHeaderCellProps) {
  return <th data-ui="plain-table-header-cell" {...props} />;
}

export function PlainTableCell(props: PlainTableCellProps) {
  return <td data-ui="plain-table-cell" {...props} />;
}
