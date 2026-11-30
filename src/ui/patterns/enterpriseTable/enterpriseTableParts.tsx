"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Column, Table } from "@tanstack/react-table";
import { Button } from "../../components/button";
import { Checkbox } from "../../components/checkbox";
import { Input } from "../../components/input";
import { Popover } from "../../components/popover";
import { Select, SelectContent, SelectItem, SelectValue } from "../../components/select";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  FilterIcon,
  PencilIcon,
  SlidersHorizontalIcon,
} from "../../icons";
import {
  BulkActions,
  BulkBar,
  BulkCount,
  ChoiceButton,
  ColumnsButton,
  EditError,
  EditHint,
  EditInput,
  EditSelect,
  EditableValue,
  Editor,
  IconButton,
  PageBar,
  PageControls,
  PageSize,
  PageSizeTrigger,
  PageStatus,
  PopBody,
  PopRow,
  PopTitle,
} from "./enterpriseTable.styles";
import { labelOf, pageRange } from "./enterpriseTable.utils";
import type { ColumnFilterConfig, EditableConfig, EnterpriseColumn } from "./enterpriseTable.types";

// ═══ Inline editing ══════════════════════════════════════════════════════════

interface EditableCellProps<TData> {
  config: EditableConfig<TData>;
  row: TData;
  value: unknown;
  /** What the cell shows when it is not being edited. */
  display: ReactNode;
  label: string;
  editing: boolean;
  onStart: () => void;
  /** Leave edit mode. `restoreFocus` puts focus back on the cell. */
  onStop: () => void;
}

/**
 * A cell that turns into a field. Enter or blur saves (when the value is valid
 * and changed), Escape discards, a `select` saves as soon as a choice is made.
 * A refused value keeps the cell open with the message under the field.
 */
export function EditableCell<TData>({ config, row, value, display, label, editing, onStart, onStop }: EditableCellProps<TData>) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const field = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const finishing = useRef(false);
  const errorId = useId();

  // Each edit starts from the stored value. Reset only as edit mode starts:
  // `value` changing mid-edit must not wipe the draft.
  const [wasEditing, setWasEditing] = useState(false);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) {
      setDraft(value === null || value === undefined ? "" : String(value));
      setError(undefined);
    }
  }

  useEffect(() => {
    if (!editing) return;
    finishing.current = false;
    // Focus after the field is in the DOM.
    const id = requestAnimationFrame(() => {
      field.current?.focus();
      if (config.type !== "select") field.current?.select?.();
    });
    return () => cancelAnimationFrame(id);
    // Only as edit mode starts; the field type doesn't change under an open edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  if (!(config.isEditable?.(row) ?? true)) return <>{display}</>;

  if (!editing) {
    return (
      <EditableValue onDoubleClick={onStart}>
        {display}
        <EditHint aria-hidden="true">
          <PencilIcon size={12} />
        </EditHint>
      </EditableValue>
    );
  }

  const finish = async (next: string): Promise<void> => {
    if (finishing.current) return;
    const parsed: string | number = config.type === "number" ? (next.trim() === "" ? NaN : Number(next)) : next;
    if (typeof parsed === "number" && Number.isNaN(parsed)) {
      setError("Enter a number");
      return;
    }
    const refusal = config.validate?.(parsed, row);
    if (refusal) {
      setError(refusal);
      return;
    }
    if (String(parsed) === (value === null || value === undefined ? "" : String(value))) {
      finishing.current = true;
      onStop();
      return;
    }
    finishing.current = true;
    setSaving(true);
    try {
      await config.onCommit(row, parsed);
      setSaving(false);
      onStop();
    } catch (err) {
      finishing.current = false;
      setSaving(false);
      setError(err instanceof Error ? err.message : "Could not save");
    }
  };

  const cancel = () => {
    finishing.current = true;
    onStop();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      void finish(draft);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else {
      event.stopPropagation();
    }
  };

  return (
    <Editor>
      {config.type === "select" ? (
        <EditSelect
          ref={field}
          value={draft}
          disabled={saving}
          $invalid={Boolean(error)}
          aria-label={`Edit ${label}`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            void finish(event.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!finishing.current && !saving) cancel();
          }}
        >
          {(config.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </EditSelect>
      ) : (
        <EditInput
          ref={field}
          type={config.type === "number" ? "number" : "text"}
          value={draft}
          disabled={saving}
          $invalid={Boolean(error)}
          aria-label={`Edit ${label}`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(undefined);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (finishing.current || saving) return;
            // Leaving the field saves a valid change; an invalid one is dropped.
            if (config.type === "number" && Number.isNaN(Number(draft))) return cancel();
            if (config.validate?.(config.type === "number" ? Number(draft) : draft, row)) return cancel();
            void finish(draft);
          }}
        />
      )}
      {error && (
        <EditError id={errorId} role="alert">
          {error}
        </EditError>
      )}
    </Editor>
  );
}

// ═══ Column menu ═════════════════════════════════════════════════════════════

export function ColumnMenu<TData>({ table, labels }: { table: Table<TData>; labels: Record<string, string> }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide());
  const visibleCount = table.getVisibleLeafColumns().filter((c) => c.getCanHide()).length;

  return (
    <>
      <ColumnsButton
        ref={setAnchor}
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        data-testid="enterprise-table-columns-button"
      >
        <SlidersHorizontalIcon size={14} />
        Columns
      </ColumnsButton>
      <Popover open={open} onOpenChange={setOpen} anchor={anchor} placement="bottom-end" width={240} aria-label="Choose columns">
        <PopBody data-ui="enterprise-table-column-menu">
          <PopTitle>Show columns</PopTitle>
          {hideable.map((column) => (
            <Checkbox
              key={column.id}
              checked={column.getIsVisible()}
              disabled={column.getIsVisible() && visibleCount === 1}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
            >
              {labels[column.id] ?? column.id}
            </Checkbox>
          ))}
          <PopRow>
            <Button variant="ghost" size="sm" onClick={() => table.resetColumnVisibility()}>
              Reset
            </Button>
          </PopRow>
        </PopBody>
      </Popover>
    </>
  );
}

// ═══ Header filter ═══════════════════════════════════════════════════════════

export function FilterControl<TData>({
  column,
  config,
  label,
}: {
  column: Column<TData, unknown>;
  config: ColumnFilterConfig;
  label: string;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const value = column.getFilterValue();
  const active = value !== undefined && value !== "";

  return (
    <>
      <IconButton
        ref={setAnchor}
        type="button"
        $active={active}
        aria-label={`Filter ${label}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`Filter ${label}`}
        onClick={() => setOpen((o) => !o)}
      >
        <FilterIcon size={14} />
      </IconButton>
      <Popover open={open} onOpenChange={setOpen} anchor={anchor} width={240} aria-label={`Filter ${label}`}>
        <PopBody>
          <PopTitle>Filter {label}</PopTitle>
          {config.type === "text" ? (
            <Input
              autoFocus
              value={typeof value === "string" ? value : ""}
              placeholder={config.placeholder ?? `Contains…`}
              aria-label={`${label} contains`}
              onChange={(event) => column.setFilterValue(event.target.value || undefined)}
            />
          ) : (
            <>
              <ChoiceButton type="button" $active={!active} onClick={() => column.setFilterValue(undefined)}>
                All
              </ChoiceButton>
              {(config.options ?? []).map((option) => (
                <ChoiceButton
                  key={option.value}
                  type="button"
                  $active={value === option.value}
                  aria-pressed={value === option.value}
                  onClick={() => column.setFilterValue(option.value)}
                >
                  {option.label}
                </ChoiceButton>
              ))}
            </>
          )}
          {active && (
            <PopRow>
              <Button variant="ghost" size="sm" onClick={() => column.setFilterValue(undefined)}>
                Clear
              </Button>
            </PopRow>
          )}
        </PopBody>
      </Popover>
    </>
  );
}

// ═══ Pagination ══════════════════════════════════════════════════════════════

export function PaginationBar({
  page,
  pageSize,
  total,
  pageSizeOptions,
  onChange,
}: {
  /** 1-based. */
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions: number[];
  onChange: (change: { page: number; pageSize: number }) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const { from, to } = pageRange(page, pageSize, total);
  const go = (next: number) => onChange({ page: Math.min(Math.max(next, 1), pageCount), pageSize });
  return (
    <PageBar data-ui="enterprise-table-pagination">
      <span aria-live="polite">{total === 0 ? "No rows" : `Showing ${from}–${to} of ${total}`}</span>
      <PageSize>
        <span id="enterprise-table-page-size-label">Rows per page</span>
        <Select value={String(pageSize)} onValueChange={(value) => onChange({ page: 1, pageSize: Number(value) })}>
          <PageSizeTrigger aria-labelledby="enterprise-table-page-size-label">
            <SelectValue />
          </PageSizeTrigger>
          <SelectContent compact matchTriggerWidth>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)} compact hideIndicator>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageSize>
      <PageControls>
        <Button variant="ghost" size="icon" aria-label="First page" disabled={page <= 1} onClick={() => go(1)}>
          <ChevronsLeftIcon size={16} />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => go(page - 1)}>
          <ChevronLeftIcon size={16} />
        </Button>
        <PageStatus>
          Page {page} of {pageCount}
        </PageStatus>
        <Button variant="ghost" size="icon" aria-label="Next page" disabled={page >= pageCount} onClick={() => go(page + 1)}>
          <ChevronRightIcon size={16} />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Last page" disabled={page >= pageCount} onClick={() => go(pageCount)}>
          <ChevronsRightIcon size={16} />
        </Button>
      </PageControls>
    </PageBar>
  );
}

// ═══ Bulk actions ════════════════════════════════════════════════════════════

export function BulkActionBar({
  count,
  onClear,
  children,
}: {
  count: number;
  onClear: () => void;
  children?: ReactNode;
}) {
  return (
    <BulkBar role="region" aria-label="Bulk actions" data-ui="enterprise-table-bulk-bar">
      <BulkCount aria-live="polite">{count} selected</BulkCount>
      <BulkActions>{children}</BulkActions>
      <Button variant="ghost" size="sm" onClick={onClear}>
        Clear selection
      </Button>
    </BulkBar>
  );
}

/** Column definitions keyed by id, for lookups while rendering. */
export function indexColumns<TData>(columns: EnterpriseColumn<TData>[]) {
  const byId = new Map<string, EnterpriseColumn<TData>>();
  const labels: Record<string, string> = {};
  for (const col of columns) {
    byId.set(col.id, col);
    labels[col.id] = labelOf(col);
  }
  return { byId, labels };
}
