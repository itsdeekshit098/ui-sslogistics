import type { ReactNode } from "react";
import type { RuleSet } from "styled-components";
import type { RowAction } from "../dataTable/dataTable.types";
import type {
  ColumnFiltersState,
  ColumnOrderState,
  ExpandedState,
  RowSelectionState,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";

export type {
  ColumnFiltersState,
  ColumnOrderState,
  ExpandedState,
  RowSelectionState,
  SortingState,
  VisibilityState,
};

export type Align = "left" | "center" | "right";

/** What a column's `cell` renderer is given. */
export interface CellContext<TData> {
  row: TData;
  /** The column's accessor applied to the row (`undefined` when it has none). */
  value: unknown;
  /** Position among the rows currently shown. */
  rowIndex: number;
  /** 0 for a top-level row, 1 for a sub-row, and so on. */
  depth: number;
}

export interface ChoiceOption {
  value: string;
  label: string;
}

/** A filter control in the column header. */
export interface ColumnFilterConfig {
  type: "text" | "select";
  /** The choices for a `select` filter. */
  options?: ChoiceOption[];
  placeholder?: string;
}

/** Makes a column's cells editable in place (double-click, or Enter / F2 on a focused cell). */
export interface EditableConfig<TData> {
  type: "text" | "number" | "select";
  /** The choices for a `select` cell. */
  options?: ChoiceOption[];
  /** Return a message to refuse the value; the cell then stays in edit mode. */
  validate?: (value: string | number, row: TData) => string | undefined;
  /** Save the value. Return a promise and the cell shows it is saving until it settles. */
  onCommit: (row: TData, value: string | number) => void | Promise<void>;
  /** Rows for which this returns `false` show plain text. */
  isEditable?: (row: TData) => boolean;
}

export interface EnterpriseColumn<TData> {
  /** Unique within the table. */
  id: string;
  header: ReactNode;
  /** Plain-text name for the column menu and assistive technology. Defaults to `header` when that is a string. */
  label?: string;
  /** A key of the row, or a function, that gives the cell's value (used for sorting, filtering and `cell`). */
  accessor?: (keyof TData & string) | ((row: TData) => unknown);
  /** Draws the cell. Defaults to the value as text. */
  cell?: (context: CellContext<TData>) => ReactNode;
  /** Content for the footer row: a node, or a function of every row that passes the filters. */
  footer?: ReactNode | ((rows: TData[]) => ReactNode);
  align?: Align;
  /** Width in px. Default 160. Columns have a real width so pinned columns can stick at the right offset. */
  size?: number;
  minSize?: number;
  maxSize?: number;
  /** Keep the column in view while the table scrolls sideways. */
  pin?: "left" | "right";
  /** Default: sortable whenever the column has an accessor. */
  sortable?: boolean;
  /** Compare two rows. Defaults to a type-aware comparison of the accessor's values. */
  sortFn?: (a: TData, b: TData) => number;
  /** Default: follows the table's `resizable`. */
  resizable?: boolean;
  /** Whether the column can be hidden from the column menu. Default true. */
  hideable?: boolean;
  /** Start hidden (uncontrolled visibility only). */
  defaultHidden?: boolean;
  /** Cut long text with an ellipsis instead of wrapping. */
  truncate?: boolean;
  /** Numbers of equal width, so a column of amounts lines up. */
  tabular?: boolean;
  /** Explains the column; shown as the header's tooltip and read by assistive technology. */
  description?: string;
  filter?: ColumnFilterConfig;
  editable?: EditableConfig<TData>;
  /** How many columns this row's cell spans (1 = none). The cells it covers are not drawn. */
  colSpan?: (row: TData, rowIndex: number) => number;
  /** How many rows this cell spans (1 = none). The cells below it are not drawn. */
  rowSpan?: (row: TData, rowIndex: number, rows: TData[]) => number;
  /** Extra rules for the column's cells, as a `css` fragment. */
  css?: RuleSet<object>;
  /**
   * Where this column goes in a phone-width card: "title" (default for the
   * first column), "subtitle", "trailing" (top right), "field" (labelled, the
   * default for the rest), "footer" or "hidden". Same roles as `DataTable`.
   */
  mobile?: "title" | "subtitle" | "trailing" | "field" | "footer" | "hidden";
}

export interface EnterpriseTablePagination {
  /** `client`: the table slices `data` itself. `server`: `data` is already one page and `total` is the full count. Default `client`. */
  mode?: "client" | "server";
  /** 1-based. Controlled when given. */
  page?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Total rows, for `server` mode. */
  total?: number;
  onChange?: (change: { page: number; pageSize: number }) => void;
}

export interface EnterpriseTableProps<TData> {
  data: TData[];
  columns: EnterpriseColumn<TData>[];
  /** A stable id for each row. Default: the row's `id`, else its index. */
  getRowId?: (row: TData, index: number) => string;
  /** The table's accessible name. */
  caption: string;
  /** Content for the left of the toolbar (a search box, filters). The column menu sits on the right. */
  toolbar?: ReactNode;
  loading?: boolean;
  /** Shown instead of the rows when there are none. */
  empty?: ReactNode;
  /** Shown instead of the rows when loading failed. */
  error?: ReactNode;
  dense?: boolean;
  striped?: boolean;
  stickyHeader?: boolean;
  stickyFooter?: boolean;
  /** Size columns to their content (those without a `size`) instead of a fixed width each. For lists with rich cells; not for resizing or pinned columns. */
  fit?: boolean;
  /** Maximum height of the scrolling area, in px or any CSS length. Needed for a sticky header to have something to stick to. */
  height?: number | string;

  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** The parent sorts (a server); the table only shows the state. */
  manualSorting?: boolean;

  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
  /** The parent filters (a server); the table only shows the state. */
  manualFiltering?: boolean;

  selection?: "none" | "single" | "multi";
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  isRowSelectable?: (row: TData) => boolean;
  /** Buttons for the bar that appears when rows are selected. */
  bulkActions?: (selectedRows: TData[], clear: () => void) => ReactNode;

  /** Content shown under a row when it is expanded (a detail panel, or another table). */
  renderExpanded?: (row: TData) => ReactNode;
  /** Child rows, shown indented under their parent. */
  getSubRows?: (row: TData) => TData[] | undefined;
  expanded?: ExpandedState;
  defaultExpanded?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;

  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;
  /** Show the "Columns" menu. Default: yes when any column can be hidden. */
  columnMenu?: boolean;
  columnOrder?: ColumnOrderState;
  onColumnOrderChange?: (order: ColumnOrderState) => void;
  /** Columns can be dragged by their header (or moved with Alt + arrow keys). */
  reorderableColumns?: boolean;
  /** Columns can be resized from the right edge of their header (or with the arrow keys). */
  resizable?: boolean;

  /** Rows get a drag handle. Called with the rows' positions in `data`; reorder `data` and pass it back. */
  reorderableRows?: boolean;
  onRowReorder?: (fromIndex: number, toIndex: number) => void;

  onRowClick?: (row: TData) => void;
  /** Buttons at the right end of each row (and in the "⋯" sheet on a phone). Same shape as `DataTable`. */
  rowActions?: RowAction<TData>[];
  actionsLabel?: string;
  /** On a phone a plain list becomes cards (default) or a timeline; a table with selection, expansion, row reordering or editable cells keeps its grid. Sorting and header filters are not shown there; filter from the toolbar. */
  mobileLayout?: "cards" | "timeline";
  /** A card body of your own, in place of the one built from the columns. */
  mobileCard?: (row: TData, index: number) => ReactNode;
  /** Extra rules for one row, as a `css` fragment. */
  rowCss?: (row: TData) => RuleSet<object> | undefined;

  pagination?: EnterpriseTablePagination;
  className?: string;
}
