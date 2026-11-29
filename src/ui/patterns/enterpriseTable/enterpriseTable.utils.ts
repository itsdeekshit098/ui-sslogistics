import type { ColumnDef } from "@tanstack/react-table";
import type { EnterpriseColumn } from "./enterpriseTable.types";

/** Ids of the columns the table adds itself. They are always pinned to the left. */
export const DRAG_ID = "__drag";
export const SELECT_ID = "__select";
export const EXPAND_ID = "__expand";
export const ACTIONS_ID = "__actions";
export const SYNTHETIC_IDS: readonly string[] = [DRAG_ID, SELECT_ID, EXPAND_ID, ACTIONS_ID];
export const isSynthetic = (id: string) => SYNTHETIC_IDS.includes(id);

export const DEFAULT_SIZE = 160;
export const MIN_SIZE = 60;
export const MAX_SIZE = 800;
export const SYNTHETIC_SIZE: Record<string, number> = { [DRAG_ID]: 36, [SELECT_ID]: 44, [EXPAND_ID]: 40 };
export const DEFAULT_PAGE_SIZES = [10, 25, 50, 100];

/** The value a column shows for a row. */
export function readValue<TData>(row: TData, accessor: EnterpriseColumn<TData>["accessor"]): unknown {
  if (!accessor) return undefined;
  if (typeof accessor === "function") return accessor(row);
  return (row as Record<string, unknown>)[accessor];
}

/** The column's plain-text name. */
export function labelOf<TData>(column: Pick<EnterpriseColumn<TData>, "id" | "label" | "header">): string {
  if (column.label) return column.label;
  return typeof column.header === "string" ? column.header : column.id;
}

/**
 * Orders two cell values: empty values last, numbers as numbers, dates as
 * dates, everything else as text with digits compared by value ("2" < "10").
 */
export function defaultCompare(a: unknown, b: unknown): number {
  const aEmpty = a === null || a === undefined || a === "";
  const bEmpty = b === null || b === undefined || b === "";
  if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** TanStack column definitions for the caller's columns plus the ones the table adds. */
export function toColumnDefs<TData>(
  columns: EnterpriseColumn<TData>[],
  options: { resizable: boolean; hasDrag: boolean; hasSelect: boolean; hasExpand: boolean; actionsSize?: number },
): ColumnDef<TData, unknown>[] {
  const sizeOf = (id: string) => (id === ACTIONS_ID ? (options.actionsSize ?? 60) : SYNTHETIC_SIZE[id]);
  const synthetic = (id: string): ColumnDef<TData, unknown> => ({
    id,
    size: sizeOf(id),
    minSize: sizeOf(id),
    maxSize: sizeOf(id),
    enableSorting: false,
    enableResizing: false,
    enableHiding: false,
    enableColumnFilter: false,
  });
  const defs: ColumnDef<TData, unknown>[] = [];
  if (options.hasDrag) defs.push(synthetic(DRAG_ID));
  if (options.hasSelect) defs.push(synthetic(SELECT_ID));
  if (options.hasExpand) defs.push(synthetic(EXPAND_ID));
  for (const col of columns) {
    const accessor = col.accessor;
    defs.push({
      id: col.id,
      // Empty values read as `undefined` so `sortUndefined: "last"` keeps them at the bottom in both directions.
      ...(accessor
        ? {
            accessorFn: (row: TData) => {
              const value = readValue(row, accessor);
              return value === null || value === "" ? undefined : value;
            },
          }
        : // TanStack only sorts a column that has an accessor; a column the parent sorts (`manualSorting`) needs none of its own.
          col.sortable
          ? { accessorFn: () => undefined }
          : {}),
      sortDescFirst: false,
      sortUndefined: "last" as const,
      size: col.size ?? DEFAULT_SIZE,
      minSize: col.minSize ?? MIN_SIZE,
      maxSize: col.maxSize ?? MAX_SIZE,
      enableSorting: col.sortable ?? Boolean(accessor),
      sortingFn: col.sortFn
        ? (a, b) => col.sortFn!(a.original, b.original)
        : (a, b, id) => defaultCompare(a.getValue(id), b.getValue(id)),
      enableResizing: col.resizable ?? options.resizable,
      enableHiding: col.hideable ?? true,
      enableColumnFilter: Boolean(col.filter) && Boolean(accessor),
      filterFn: col.filter?.type === "select" ? "equalsString" : "includesString",
    });
  }
  if (options.actionsSize !== undefined) defs.push(synthetic(ACTIONS_ID));
  return defs;
}

/** What a cell needs to know about spans. `hidden` cells are covered by another cell and are not drawn. */
export interface CellSpan {
  colSpan: number;
  rowSpan: number;
  hidden: boolean;
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(Math.floor(n) || min, min), max);
export const spanKey = (rowIndex: number, columnId: string) => `${rowIndex}:${columnId}`;

/**
 * Works out which cells span several columns or rows and which cells they
 * cover. `columns` is in display order and holds only the caller's columns.
 * A cell's span is cut off at the table's edge, and a cell already covered by
 * an earlier span is never the start of another.
 */
export function computeSpans<TData>(
  rows: TData[],
  columns: Pick<EnterpriseColumn<TData>, "id" | "colSpan" | "rowSpan">[],
): Map<string, CellSpan> {
  const spans = new Map<string, CellSpan>();
  if (!columns.some((c) => c.colSpan || c.rowSpan)) return spans;
  const covered = new Set<string>();
  rows.forEach((row, r) => {
    columns.forEach((col, c) => {
      const key = spanKey(r, col.id);
      if (covered.has(key)) {
        spans.set(key, { colSpan: 1, rowSpan: 1, hidden: true });
        return;
      }
      const colSpan = clamp(col.colSpan?.(row, r) ?? 1, 1, columns.length - c);
      const rowSpan = clamp(col.rowSpan?.(row, r, rows) ?? 1, 1, rows.length - r);
      for (let dr = 0; dr < rowSpan; dr++) {
        for (let dc = 0; dc < colSpan; dc++) {
          if (dr === 0 && dc === 0) continue;
          covered.add(spanKey(r + dr, columns[c + dc].id));
        }
      }
      if (colSpan > 1 || rowSpan > 1) spans.set(key, { colSpan, rowSpan, hidden: false });
    });
  });
  return spans;
}

/** A copy of `list` with the item at `from` moved to `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  if (from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(Math.min(Math.max(to, 0), next.length), 0, item);
  return next;
}

/** "Showing 11–20 of 134" — numbers only, so it can be wrapped in the caller's language. */
export function pageRange(page: number, pageSize: number, total: number) {
  if (total === 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(page * pageSize, total) };
}
