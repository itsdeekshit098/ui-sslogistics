"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type RefObject,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnSizingState,
  type Header,
  type Row as TableRow,
} from "@tanstack/react-table";
import { Checkbox } from "../../components/checkbox";
import { Skeleton } from "../../components/skeleton";
import { useControllableState } from "../../hooks/useControllableState";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, ChevronsUpDownIcon, GripVerticalIcon } from "../../icons";
import { toCssLength } from "../../utils/cssLength";
import { EmptyState } from "../emptyState";
import { RowActionButton } from "../dataTable/dataTableRowAction";
import { MobileCards } from "../dataTable/dataTableMobileCards";
import type { ColumnDef as CardColumn } from "../dataTable/dataTable.types";
import {
  BulkActionBar,
  ColumnMenu,
  EditableCell,
  FilterControl,
  PaginationBar,
  indexColumns,
} from "./enterpriseTableParts";
import {
  ActionCell,
  CellFlex,
  CellText,
  DragHandle,
  ExpandCell,
  ExpandInner,
  ExpandRow,
  FootRow,
  Frame,
  Grid,
  HeadInner,
  HeadLabel,
  HeadRow,
  IconButton,
  Indent,
  Live,
  Resizer,
  Root,
  Row,
  Scroller,
  SortButton,
  SortGlyph,
  SortRank,
  StateCell,
  Td,
  Tf,
  Th,
  Toolbar,
  ToolbarEnd,
  ToolbarStart,
} from "./enterpriseTable.styles";
import {
  ACTIONS_ID,
  DEFAULT_PAGE_SIZES,
  DRAG_ID,
  EXPAND_ID,
  SELECT_ID,
  computeSpans,
  isSynthetic,
  labelOf,
  moveItem,
  spanKey,
  toColumnDefs,
  readValue,
} from "./enterpriseTable.utils";
import type {
  ColumnFiltersState,
  ColumnOrderState,
  ExpandedState,
  EnterpriseTableProps,
  RowSelectionState,
  SortingState,
  VisibilityState,
} from "./enterpriseTable.types";

const INTERACTIVE = "button, a, input, select, textarea, label, [role='checkbox'], [role='separator']";

interface Active {
  r: number;
  c: number;
}
interface Editing {
  rowId: string;
  columnId: string;
  r: number;
  c: number;
}

/** The visible width of an element, kept up to date as it resizes. */
function useViewWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

const defaultRowId = <TData,>(row: TData, index: number) => {
  const id = (row as { id?: unknown } | null)?.id;
  return id !== undefined && id !== null ? String(id) : String(index);
};

/**
 * A data grid for large, working tables: sorting, header filters, row
 * selection with a bulk-action bar, expandable and nested rows, pinned
 * columns, resizing, column visibility and order, row reordering, row and
 * column spans, inline editing, a footer row and pagination (in the browser or
 * on the server). It follows the WAI-ARIA grid pattern: arrow keys move
 * between cells, Space selects, Enter opens an edit or the row.
 *
 * The state logic is TanStack Table's; every pixel is ours. For an ordinary
 * list that needs none of this, use `DataTable`.
 */
export function EnterpriseTable<TData>(props: EnterpriseTableProps<TData>) {
  const {
    data,
    columns,
    getRowId,
    caption,
    toolbar,
    loading = false,
    empty,
    error,
    dense = false,
    striped = false,
    stickyHeader = false,
    stickyFooter = false,
    fit = false,
    height,
    manualSorting = false,
    manualFiltering = false,
    selection = "none",
    isRowSelectable,
    bulkActions,
    renderExpanded,
    getSubRows,
    columnMenu,
    reorderableColumns = false,
    resizable = false,
    reorderableRows = false,
    onRowReorder,
    onRowClick,
    rowCss,
    rowActions,
    actionsLabel = "Actions",
    mobileLayout = "cards",
    mobileCard,
    pagination,
    className,
  } = props;

  // On a phone the pinned columns would fill the screen and leave nothing to scroll: only the ones the table adds stay pinned.
  const isMobile = useIsMobile();
  const hasSelect = selection !== "none";
  const hasExpand = Boolean(renderExpanded || getSubRows);
  const hasDrag = reorderableRows;
  const desktopActions = useMemo(() => rowActions?.filter((a) => !a.mobileOnly) ?? [], [rowActions]);
  const hasActions = desktopActions.length > 0;
  // Room for the buttons, plus the chevron when the whole row opens something.
  // A destructive button keeps a little extra distance from its neighbour.
  const dangerGaps = desktopActions.filter((a) => a.variant === "danger").length * 12;
  const actionsSize = hasActions
    ? 24 + desktopActions.length * 42 + dangerGaps + (onRowClick ? 24 : 0)
    : undefined;
  const { byId, labels } = useMemo(() => indexColumns(columns), [columns]);

  // ── State: each piece is controlled when the caller passes it, else kept here ──
  const [sorting, setSorting] = useControllableState<SortingState>({
    value: props.sorting,
    defaultValue: props.defaultSorting ?? [],
    onChange: props.onSortingChange,
  });
  const [columnFilters, setColumnFilters] = useControllableState<ColumnFiltersState>({
    value: props.columnFilters,
    defaultValue: [],
    onChange: props.onColumnFiltersChange,
  });
  const [rowSelection, setRowSelection] = useControllableState<RowSelectionState>({
    value: props.rowSelection,
    defaultValue: {},
    onChange: props.onRowSelectionChange,
  });
  const [expanded, setExpanded] = useControllableState<ExpandedState>({
    value: props.expanded,
    defaultValue: props.defaultExpanded ?? {},
    onChange: props.onExpandedChange,
  });
  const [columnVisibility, setColumnVisibility] = useControllableState<VisibilityState>({
    value: props.columnVisibility,
    defaultValue: Object.fromEntries(columns.filter((c) => c.defaultHidden).map((c) => [c.id, false])),
    onChange: props.onColumnVisibilityChange,
  });
  const [columnOrder, setColumnOrder] = useControllableState<ColumnOrderState>({
    value: props.columnOrder,
    defaultValue: [],
    onChange: props.onColumnOrderChange,
  });
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});

  // ── Pagination ──
  const paginated = Boolean(pagination);
  const serverPaging = pagination?.mode === "server";
  const sizeOptions = pagination?.pageSizeOptions ?? DEFAULT_PAGE_SIZES;
  const [innerIndex, setInnerIndex] = useState(0);
  const [innerSize, setInnerSize] = useState(pagination?.pageSize ?? sizeOptions[0]);
  const pageIndex = pagination?.page !== undefined ? pagination.page - 1 : innerIndex;
  const pageSize = pagination?.pageSize ?? innerSize;
  const onPageChange = useRef(pagination?.onChange);
  useEffect(() => {
    onPageChange.current = pagination?.onChange;
  });
  const setPaging = useCallback((index: number, size: number) => {
    setInnerIndex(index);
    setInnerSize(size);
    onPageChange.current?.({ page: index + 1, pageSize: size });
  }, []);

  const pinning = useMemo(
    () => ({
      left: [
        ...(hasDrag ? [DRAG_ID] : []),
        ...(hasSelect ? [SELECT_ID] : []),
        ...(hasExpand ? [EXPAND_ID] : []),
        ...(isMobile ? [] : columns.filter((c) => c.pin === "left").map((c) => c.id)),
      ],
      right: [...(isMobile ? [] : columns.filter((c) => c.pin === "right").map((c) => c.id)), ...(hasActions ? [ACTIONS_ID] : [])],
    }),
    [columns, hasDrag, hasSelect, hasExpand, hasActions, isMobile],
  );

  const defs = useMemo(
    () => toColumnDefs(columns, { resizable, hasDrag, hasSelect, hasExpand, actionsSize }),
    [columns, resizable, hasDrag, hasSelect, hasExpand, actionsSize],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack's table; the React Compiler is not enabled here
  const table = useReactTable<TData>({
    data,
    columns: defs,
    getRowId: getRowId ?? defaultRowId,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      expanded,
      columnVisibility,
      columnOrder,
      columnPinning: pinning,
      columnSizing,
      ...(paginated ? { pagination: { pageIndex, pageSize } } : {}),
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater({ pageIndex, pageSize }) : updater;
      setPaging(next.pageIndex, next.pageSize);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    ...(paginated && !serverPaging ? { getPaginationRowModel: getPaginationRowModel() } : {}),
    getSubRows,
    getRowCanExpand: (row) => Boolean(renderExpanded) || (row.subRows?.length ?? 0) > 0,
    manualSorting,
    manualFiltering,
    manualPagination: serverPaging,
    ...(serverPaging ? { rowCount: pagination?.total ?? data.length } : {}),
    autoResetPageIndex: false,
    autoResetExpanded: false,
    enableMultiRowSelection: selection === "multi",
    enableRowSelection: (row) => (isRowSelectable ? isRowSelectable(row.original) : true),
    enableSubRowSelection: false,
    enableColumnPinning: true,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
  });

  // Back to the first page when a filter changes, and off a page that no longer exists.
  const filterKey = JSON.stringify(columnFilters);
  const previousFilterKey = useRef(filterKey);
  const totalRows = table.getRowCount();
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
  useEffect(() => {
    if (!paginated) return;
    if (previousFilterKey.current !== filterKey) {
      previousFilterKey.current = filterKey;
      if (pageIndex !== 0) setPaging(0, pageSize);
    } else if (!loading && !serverPaging && pageIndex > pageCount - 1) {
      setPaging(pageCount - 1, pageSize);
    }
  });

  // ── Derived layout ──
  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const displayColumns = headers.map((h) => h.column);
  const rows = table.getRowModel().rows;
  const userColumns = displayColumns.filter((c) => !isSynthetic(c.id)).map((c) => byId.get(c.id)!);
  const firstUserColumnId = userColumns[0]?.id;
  const spans = useMemo(
    () => computeSpans(rows.map((r) => r.original), userColumns),
    // `rows` and the column list change identity with the data, which is when spans must be redone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, userColumns.map((c) => c.id).join("|")],
  );
  const rowOffset = paginated ? pageIndex * pageSize : 0;
  const hasFooter = columns.some((c) => c.footer !== undefined);
  const showColumnMenu = columnMenu ?? columns.some((c) => c.hideable !== false);
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;
  const gridRef = useRef<HTMLTableElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const viewWidth = useViewWidth(scrollerRef);

  // ── Focus, editing, drag, announcements ──
  const [active, setActive] = useState<Active>({ r: 0, c: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);
  const [dragRow, setDragRow] = useState<{ id: string; index: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; edge: "above" | "below" } | null>(null);
  const [dragColumn, setDragColumn] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const resizing = useRef(false);
  const lastSelected = useRef<number | null>(null);
  const shiftHeld = useRef(false);

  useEffect(() => {
    const stop = () => {
      resizing.current = false;
    };
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchend", stop);
    };
  }, []);

  const focusCell = useCallback(
    (r: number, c: number, stepR = 0, stepC = 0) => {
      const grid = gridRef.current;
      if (!grid) return;
      const maxR = rows.length;
      const maxC = displayColumns.length - 1;
      let rr = Math.min(Math.max(r, 0), maxR);
      let cc = Math.min(Math.max(c, 0), maxC);
      // A cell covered by a span is not in the DOM: keep stepping the same way to the next one that is.
      for (let guard = 0; guard < 200; guard++) {
        const el = grid.querySelector<HTMLElement>(`[data-r="${rr}"][data-c="${cc}"]`);
        if (el) {
          setActive({ r: rr, c: cc });
          el.focus();
          return;
        }
        const nr = rr + stepR;
        const nc = cc + stepC;
        if (nr < 0 || nr > maxR || nc < 0 || nc > maxC || (stepR === 0 && stepC === 0)) return;
        rr = nr;
        cc = nc;
      }
    },
    [rows.length, displayColumns.length],
  );

  const centerColumnIds = () => displayColumns.filter((c) => !c.getIsPinned() && !isSynthetic(c.id)).map((c) => c.id);

  const commitColumnOrder = (newCenter: string[]) => {
    const left = displayColumns.filter((c) => c.getIsPinned() === "left").map((c) => c.id);
    const right = displayColumns.filter((c) => c.getIsPinned() === "right").map((c) => c.id);
    const hidden = table
      .getAllLeafColumns()
      .filter((c) => !c.getIsVisible())
      .map((c) => c.id);
    setColumnOrder([...left, ...newCenter, ...hidden, ...right]);
  };

  const moveColumn = (id: string, delta: number) => {
    const center = centerColumnIds();
    const from = center.indexOf(id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= center.length) return;
    commitColumnOrder(moveItem(center, from, to));
    setAnnouncement(`${labels[id] ?? id} moved to position ${to + 1} of ${center.length}`);
  };

  const dropColumn = (targetId: string) => {
    if (!dragColumn || dragColumn === targetId) return;
    const center = centerColumnIds();
    const from = center.indexOf(dragColumn);
    const to = center.indexOf(targetId);
    if (from >= 0 && to >= 0) commitColumnOrder(moveItem(center, from, to));
  };

  const moveRowByKeyboard = (row: TableRow<TData>, delta: number) => {
    // Step over the row that is next on screen, which under a sort or filter is not the next one in `data`.
    const visible = rows.findIndex((r) => r.id === row.id);
    const neighbour = rows[visible + delta];
    if (visible < 0 || !neighbour) return;
    onRowReorder?.(row.index, neighbour.index);
    setAnnouncement(`Row moved to position ${visible + delta + 1} of ${rows.length}`);
  };

  const finishRowDrag = (target: TableRow<TData>) => {
    if (dragRow && dropTarget) {
      let to = target.index + (dropTarget.edge === "below" ? 1 : 0);
      if (dragRow.index < to) to -= 1;
      if (to !== dragRow.index) onRowReorder?.(dragRow.index, to);
    }
    setDragRow(null);
    setDropTarget(null);
  };

  // ── Keyboard: the WAI-ARIA grid pattern ──
  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const el = event.target as HTMLElement;
    if (el.dataset.r === undefined) return; // a control inside a cell handles its own keys
    const r = Number(el.dataset.r);
    const c = Number(el.dataset.c);
    const maxR = rows.length;
    const maxC = displayColumns.length - 1;
    const go = (nr: number, nc: number, sr: number, sc: number) => {
      event.preventDefault();
      focusCell(nr, nc, sr, sc);
    };
    switch (event.key) {
      case "ArrowRight":
        if (event.altKey && r === 0 && reorderableColumns) {
          event.preventDefault();
          moveColumn(displayColumns[c].id, 1);
          return;
        }
        return go(r, c + 1, 0, 1);
      case "ArrowLeft":
        if (event.altKey && r === 0 && reorderableColumns) {
          event.preventDefault();
          moveColumn(displayColumns[c].id, -1);
          return;
        }
        return go(r, c - 1, 0, -1);
      case "ArrowDown":
        return go(r + 1, c, 1, 0);
      case "ArrowUp":
        return go(r - 1, c, -1, 0);
      case "PageDown":
        return go(r + 10, c, -1, 0);
      case "PageUp":
        return go(r - 10, c, 1, 0);
      case "Home":
        return event.ctrlKey ? go(0, 0, 0, 1) : go(r, 0, 0, 1);
      case "End":
        return event.ctrlKey ? go(maxR, maxC, 0, -1) : go(r, maxC, 0, -1);
      case " ": {
        event.preventDefault();
        if (r === 0) {
          const column = displayColumns[c];
          if (column.getCanSort()) column.toggleSorting(undefined, event.shiftKey);
        } else if (hasSelect) {
          const row = rows[r - 1];
          if (row?.getCanSelect()) row.toggleSelected();
        }
        return;
      }
      case "Enter":
      case "F2": {
        if (r === 0) {
          event.preventDefault();
          const column = displayColumns[c];
          if (column.getCanSort()) column.toggleSorting(undefined, event.shiftKey);
          return;
        }
        const row = rows[r - 1];
        const column = displayColumns[c];
        const def = byId.get(column.id);
        if (row && def?.editable && (def.editable.isEditable?.(row.original) ?? true)) {
          event.preventDefault();
          setEditing({ rowId: row.id, columnId: column.id, r, c });
        } else if (row && onRowClick && event.key === "Enter") {
          event.preventDefault();
          onRowClick(row.original);
        }
        return;
      }
      case "a":
      case "A":
        if ((event.ctrlKey || event.metaKey) && selection === "multi") {
          event.preventDefault();
          table.toggleAllPageRowsSelected(true);
        }
        return;
      default:
    }
  };

  const stopEditing = (restore: boolean) => {
    const was = editing;
    setEditing(null);
    if (restore && was) requestAnimationFrame(() => focusCell(was.r, was.c));
  };

  // ── Rendering helpers ──
  const clickRow = (event: MouseEvent, row: TableRow<TData>) => {
    if (!onRowClick) return;
    if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
    onRowClick(row.original);
  };

  const renderHeader = (header: Header<TData, unknown>, c: number) => {
    const column = header.column;
    const id = column.id;
    const def = byId.get(id);
    const synthetic = isSynthetic(id);
    const label = def ? labelOf(def) : id;
    const pin = column.getIsPinned() || undefined;
    const sorted = column.getIsSorted();
    const sortable = column.getCanSort();
    const sortRank = sorting.length > 1 ? column.getSortIndex() + 1 : 0;
    const canReorder = reorderableColumns && !synthetic && !pin;
    const edge = pin === "left" ? column.getIsLastColumn("left") : pin === "right" ? column.getIsFirstColumn("right") : false;

    return (
      <Th
        key={header.id}
        role="columnheader"
        scope="col"
        aria-colindex={c + 1}
        aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : sortable ? "none" : undefined}
        data-r={0}
        data-c={c}
        data-col-id={id}
        tabIndex={active.r === 0 && active.c === c ? 0 : -1}
        $size={fit && def && def.size === undefined ? undefined : column.getSize()}
        $align={id === ACTIONS_ID ? "right" : def?.align}
        $pin={pin}
        $edge={edge}
        $offset={pin === "left" ? column.getStart("left") : pin === "right" ? column.getAfter("right") : 0}
        $dense={dense}
        $sticky={stickyHeader}
        $dragOver={overColumn === id && dragColumn !== id}
        $css={def?.css}
        draggable={canReorder || undefined}
        onFocus={() => setActive({ r: 0, c })}
        onDragStart={(event: DragEvent) => {
          if (!canReorder || resizing.current) return event.preventDefault();
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", id);
          setDragColumn(id);
        }}
        onDragOver={(event: DragEvent) => {
          if (!dragColumn || !canReorder) return;
          event.preventDefault();
          setOverColumn(id);
        }}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          dropColumn(id);
          setDragColumn(null);
          setOverColumn(null);
        }}
        onDragEnd={() => {
          setDragColumn(null);
          setOverColumn(null);
        }}
      >
        <HeadInner $align={id === ACTIONS_ID ? "right" : def?.align}>
          {id === SELECT_ID ? (
            selection === "multi" ? (
              <Checkbox
                aria-label="Select all rows on this page"
                checked={table.getIsAllPageRowsSelected()}
                indeterminate={table.getIsSomePageRowsSelected()}
                onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
              />
            ) : null
          ) : id === ACTIONS_ID ? (
            <HeadLabel>{actionsLabel}</HeadLabel>
          ) : synthetic ? null : sortable ? (
            <SortButton
              type="button"
              title={def?.description}
              onClick={(event) => column.toggleSorting(undefined, event.shiftKey)}
            >
              <HeadLabel>{def?.header}</HeadLabel>
              <SortGlyph $active={Boolean(sorted)} aria-hidden="true">
                {sorted === "asc" ? (
                  <ChevronUpIcon size={14} />
                ) : sorted === "desc" ? (
                  <ChevronDownIcon size={14} />
                ) : (
                  <ChevronsUpDownIcon size={14} />
                )}
              </SortGlyph>
              {sortRank > 0 && sorted && <SortRank aria-hidden="true">{sortRank}</SortRank>}
            </SortButton>
          ) : (
            <HeadLabel title={def?.description}>{def?.header}</HeadLabel>
          )}
          {def?.filter && column.getCanFilter() && <FilterControl column={column} config={def.filter} label={label} />}
        </HeadInner>
        {column.getCanResize() && (
          <Resizer
            role="separator"
            aria-orientation="vertical"
            aria-label={`Resize ${label}`}
            aria-valuenow={column.getSize()}
            aria-valuemin={column.columnDef.minSize}
            aria-valuemax={column.columnDef.maxSize}
            tabIndex={0}
            draggable={false}
            $active={column.getIsResizing()}
            onMouseDown={(event) => {
              resizing.current = true;
              header.getResizeHandler()(event);
            }}
            onTouchStart={(event) => {
              resizing.current = true;
              header.getResizeHandler()(event);
            }}
            onDoubleClick={() => column.resetSize()}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              event.stopPropagation();
              const step = (event.shiftKey ? 50 : 10) * (event.key === "ArrowRight" ? 1 : -1);
              const min = column.columnDef.minSize ?? 0;
              const max = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;
              setColumnSizing((prev) => ({ ...prev, [id]: Math.min(Math.max(column.getSize() + step, min), max) }));
            }}
          />
        )}
      </Th>
    );
  };

  const renderCell = (row: TableRow<TData>, rowIndex: number, cell: ReturnType<TableRow<TData>["getVisibleCells"]>[number], c: number) => {
    const column = cell.column;
    const id = column.id;
    const def = byId.get(id);
    const original = row.original;
    const synthetic = isSynthetic(id);
    const span = synthetic ? undefined : spans.get(spanKey(rowIndex, id));
    if (span?.hidden) return null;

    const pin = column.getIsPinned() || undefined;
    const edge = pin === "left" ? column.getIsLastColumn("left") : pin === "right" ? column.getIsFirstColumn("right") : false;
    const selected = row.getIsSelected();
    const r = rowIndex + 1;
    const isEditing = editing?.rowId === row.id && editing.columnId === id;

    let content: ReactNode = null;
    if (id === DRAG_ID) {
      content =
        row.depth === 0 ? (
          <DragHandle
            type="button"
            draggable
            aria-label={`Reorder row ${row.index + 1}. Alt with the arrow keys moves it.`}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", row.id);
              setDragRow({ id: row.id, index: row.index });
            }}
            onDragEnd={() => {
              setDragRow(null);
              setDropTarget(null);
            }}
            onKeyDown={(event) => {
              if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                event.preventDefault();
                event.stopPropagation();
                moveRowByKeyboard(row, event.key === "ArrowUp" ? -1 : 1);
              }
            }}
          >
            <GripVerticalIcon size={16} />
          </DragHandle>
        ) : null;
    } else if (id === SELECT_ID) {
      content = (
        <Checkbox
          aria-label={`Select row ${rowIndex + 1 + rowOffset}`}
          checked={selected}
          disabled={!row.getCanSelect()}
          onClick={(event) => {
            shiftHeld.current = event.shiftKey;
          }}
          onCheckedChange={(checked) => {
            if (shiftHeld.current && selection === "multi" && lastSelected.current !== null) {
              const [from, to] = [Math.min(lastSelected.current, rowIndex), Math.max(lastSelected.current, rowIndex)];
              setRowSelection((prev) => {
                const next = { ...prev };
                for (const r2 of rows.slice(from, to + 1)) {
                  if (r2.getCanSelect()) {
                    if (checked) next[r2.id] = true;
                    else delete next[r2.id];
                  }
                }
                return next;
              });
            } else {
              row.toggleSelected(checked);
            }
            lastSelected.current = rowIndex;
            shiftHeld.current = false;
          }}
        />
      );
    } else if (id === EXPAND_ID) {
      content = row.getCanExpand() ? (
        <IconButton
          type="button"
          aria-label={row.getIsExpanded() ? "Collapse row" : "Expand row"}
          aria-expanded={row.getIsExpanded()}
          onClick={row.getToggleExpandedHandler()}
        >
          {row.getIsExpanded() ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
        </IconButton>
      ) : null;
    } else if (id === ACTIONS_ID) {
      content = (
        <ActionCell>
          {desktopActions
            .filter((a) => !a.hidden?.(original))
            .map((action) => (
              <RowActionButton key={action.key} action={action} row={original} />
            ))}
          {onRowClick && <ChevronRightIcon size={16} aria-hidden="true" />}
        </ActionCell>
      );
    } else if (def) {
      const value = readValue(original, def.accessor);
      const display: ReactNode = def.cell
        ? def.cell({ row: original, value, rowIndex, depth: row.depth })
        : value === null || value === undefined
          ? ""
          : String(value);
      const body = def.editable ? (
        <EditableCell
          config={def.editable}
          row={original}
          value={value}
          display={display}
          label={labelOf(def)}
          editing={isEditing}
          onStart={() => setEditing({ rowId: row.id, columnId: id, r, c })}
          onStop={() => stopEditing(true)}
        />
      ) : (
        display
      );
      content =
        id === firstUserColumnId && row.depth > 0 ? (
          <CellFlex>
            <Indent $depth={row.depth} aria-hidden="true" />
            <CellText>{body}</CellText>
          </CellFlex>
        ) : (
          body
        );
    }

    return (
      <Td
        key={cell.id}
        role="gridcell"
        aria-colindex={c + 1}
        aria-selected={hasSelect && !synthetic ? selected : undefined}
        colSpan={span?.colSpan}
        rowSpan={span?.rowSpan}
        data-r={r}
        data-c={c}
        data-col-id={id}
        tabIndex={active.r === r && active.c === c ? 0 : -1}
        $align={def?.align}
        $pin={pin}
        $edge={edge}
        $offset={pin === "left" ? column.getStart("left") : pin === "right" ? column.getAfter("right") : 0}
        $dense={dense}
        $truncate={def?.truncate}
        $tabular={def?.tabular}
        $selected={selected}
        $striped={striped && rowIndex % 2 === 1}
        $spanned={Boolean(span && span.rowSpan > 1)}
        $css={def?.css}
        onFocus={(event) => {
          if (event.target === event.currentTarget) setActive({ r, c });
        }}
        onDoubleClick={() => {
          if (def?.editable && (def.editable.isEditable?.(original) ?? true)) setEditing({ rowId: row.id, columnId: id, r, c });
        }}
      >
        {content}
      </Td>
    );
  };

  const visibleCount = displayColumns.length;
  const skeletonRows = Math.min(paginated ? pageSize : 8, 10);
  const selectedRows = table.getSelectedRowModel().flatRows.map((r) => r.original);

  let body: ReactNode;
  if (error) {
    body = (
      <tr role="row">
        <StateCell role="gridcell" colSpan={visibleCount} data-ui="enterprise-table-error">
          {error}
        </StateCell>
      </tr>
    );
  } else if (loading) {
    body = Array.from({ length: skeletonRows }, (_, i) => (
      <Row key={`skeleton-${i}`} role="row" aria-hidden="true">
        {displayColumns.map((column) => {
          // Pinned columns stay pinned while loading, so nothing jumps when the rows arrive.
          const pin = column.getIsPinned() || undefined;
          const edge = pin === "left" ? column.getIsLastColumn("left") : pin === "right" ? column.getIsFirstColumn("right") : false;
          const offset = pin === "left" ? column.getStart("left") : pin === "right" ? column.getAfter("right") : 0;
          // The drag, select and expand columns are too narrow for a block.
          const hasBlock = column.id === ACTIONS_ID || !isSynthetic(column.id);
          return (
            <Td key={column.id} role="gridcell" $dense={dense} $pin={pin} $edge={edge} $offset={offset}>
              {hasBlock && <Skeleton block width="100%" height={dense ? 20 : 32} />}
            </Td>
          );
        })}
      </Row>
    ));
  } else if (rows.length === 0) {
    body = (
      <tr role="row">
        <StateCell role="gridcell" colSpan={visibleCount} data-ui="enterprise-table-empty">
          {empty ?? <EmptyState title="No results" description={columnFilters.length ? "Nothing matches the current filters." : undefined} />}
        </StateCell>
      </tr>
    );
  } else {
    body = rows.map((row, i) => {
      const expandedHere = hasExpand && renderExpanded && row.getIsExpanded();
      return (
        <Fragment key={row.id}>
          <Row
            role="row"
            aria-rowindex={rowOffset + i + 2}
            aria-selected={hasSelect ? row.getIsSelected() : undefined}
            aria-expanded={row.getCanExpand() ? row.getIsExpanded() : undefined}
            aria-level={row.depth > 0 ? row.depth + 1 : undefined}
            data-row-id={row.id}
            $selected={row.getIsSelected()}
            $clickable={Boolean(onRowClick)}
            $striped={striped && i % 2 === 1}
            $dragging={dragRow?.id === row.id}
            $dropEdge={dropTarget?.id === row.id ? dropTarget.edge : undefined}
            $css={rowCss?.(row.original)}
            onClick={(event) => clickRow(event, row)}
            onDragOver={(event: DragEvent<HTMLTableRowElement>) => {
              if (!dragRow || row.depth > 0) return;
              event.preventDefault();
              const rect = event.currentTarget.getBoundingClientRect();
              const edge = event.clientY < rect.top + rect.height / 2 ? "above" : "below";
              setDropTarget((d) => (d?.id === row.id && d.edge === edge ? d : { id: row.id, edge }));
            }}
            onDrop={(event: DragEvent<HTMLTableRowElement>) => {
              if (!dragRow) return;
              event.preventDefault();
              finishRowDrag(row);
            }}
          >
            {row.getVisibleCells().map((cell, c) => renderCell(row, i, cell, c))}
          </Row>
          {expandedHere && (
            <ExpandRow role="row">
              <ExpandCell role="gridcell" colSpan={visibleCount} data-ui="enterprise-table-expanded">
                <ExpandInner $view={viewWidth}>{renderExpanded(row.original)}</ExpandInner>
              </ExpandCell>
            </ExpandRow>
          )}
        </Fragment>
      );
    });
  }

  // Cards suit plain lists; a table that selects, expands, reorders or edits keeps its grid (scrolling sideways) on a phone.
  const cardsOnPhone = isMobile && !hasSelect && !hasExpand && !hasDrag && !columns.some((c) => c.editable);
  if (cardsOnPhone) {
    const shown = new Set(displayColumns.map((c) => c.id));
    const cardColumns: CardColumn<TData>[] = columns
      .filter((c) => shown.has(c.id))
      .map((c) => ({
        key: c.id,
        header: labelOf(c),
        align: c.align,
        mobile: c.mobile,
        cell: (row, index) => {
          const value = readValue(row, c.accessor);
          return c.cell ? c.cell({ row, value, rowIndex: index, depth: 0 }) : value === null || value === undefined ? "" : String(value);
        },
      }));
    const ids = new Map(rows.map((r) => [r.original, r.id]));
    return (
      <Root data-ui="enterprise-table" className={className}>
        {toolbar && (
          <Toolbar data-ui="enterprise-table-toolbar">
            <ToolbarStart>{toolbar}</ToolbarStart>
          </Toolbar>
        )}
        {error ? (
          <StateCell as="div" data-ui="enterprise-table-error">
            {error}
          </StateCell>
        ) : (
          <MobileCards
            columns={cardColumns}
            data={rows.map((r) => r.original)}
            rowKey={(row) => ids.get(row) ?? ""}
            loading={loading}
            emptyMessage="No results"
            emptyNode={empty}
            onRowClick={onRowClick}
            clickable={Boolean(onRowClick)}
            rowCss={rowCss}
            rowActions={rowActions}
            layout={mobileLayout}
            mobileCard={mobileCard}
          />
        )}
        {paginated && (
          <PaginationBar
            page={pageIndex + 1}
            pageSize={pageSize}
            total={totalRows}
            pageSizeOptions={sizeOptions}
            onChange={({ page, pageSize: size }) => setPaging(page - 1, size)}
          />
        )}
      </Root>
    );
  }

  const filteredOriginals = hasFooter ? table.getFilteredRowModel().rows.map((r) => r.original) : [];

  return (
    <Root data-ui="enterprise-table" className={className}>
      {(toolbar || showColumnMenu) && (
        <Toolbar data-ui="enterprise-table-toolbar">
          <ToolbarStart>{toolbar}</ToolbarStart>
          <ToolbarEnd>{showColumnMenu && <ColumnMenu table={table} labels={labels} />}</ToolbarEnd>
        </Toolbar>
      )}

      {hasSelect && selectedCount > 0 && (
        <BulkActionBar count={selectedCount} onClear={() => table.setRowSelection({})}>
          {bulkActions?.(selectedRows, () => table.setRowSelection({}))}
        </BulkActionBar>
      )}

      <Frame>
        <Scroller ref={scrollerRef} $height={height === undefined ? undefined : toCssLength(height)}>
          <Grid
            ref={gridRef}
            role="grid"
            aria-label={caption}
            aria-rowcount={(paginated ? totalRows : rows.length) + 1}
            aria-colcount={visibleCount}
            aria-multiselectable={selection === "multi" || undefined}
            aria-busy={loading || undefined}
            $width={table.getTotalSize()}
            $fit={fit}
            data-ui="enterprise-table-grid"
            onKeyDown={onGridKeyDown}
          >
            <thead role="rowgroup">
              <HeadRow role="row" aria-rowindex={1}>
                {headers.map((header, c) => renderHeader(header, c))}
              </HeadRow>
            </thead>
            <tbody role="rowgroup">{body}</tbody>
            {hasFooter && (
              <tfoot role="rowgroup">
                <FootRow role="row">
                  {displayColumns.map((column) => {
                    const def = byId.get(column.id);
                    const pin = column.getIsPinned() || undefined;
                    const footer = def?.footer;
                    return (
                      <Tf
                        key={column.id}
                        role="gridcell"
                        $align={def?.align}
                        $dense={dense}
                        $sticky={stickyFooter}
                        $tabular={def?.tabular}
                        $pin={pin}
                        $edge={pin === "left" ? column.getIsLastColumn("left") : pin === "right" ? column.getIsFirstColumn("right") : false}
                        $offset={pin === "left" ? column.getStart("left") : pin === "right" ? column.getAfter("right") : 0}
                      >
                        {typeof footer === "function" ? footer(filteredOriginals) : footer}
                      </Tf>
                    );
                  })}
                </FootRow>
              </tfoot>
            )}
          </Grid>
        </Scroller>
        {paginated && (
          <PaginationBar
            page={pageIndex + 1}
            pageSize={pageSize}
            total={totalRows}
            pageSizeOptions={sizeOptions}
            onChange={({ page, pageSize: size }) => setPaging(page - 1, size)}
          />
        )}
      </Frame>
      <Live aria-live="polite" role="status">
        {announcement}
      </Live>
    </Root>
  );
}
