import React from "react";
import type { ColumnDef } from "./dataTable.types";

export type Slot = "title" | "subtitle" | "trailing" | "field" | "footer";

/** Which part of a phone card a column belongs in. */
export function slotOf<TData>(col: ColumnDef<TData>, index: number): Slot | "hidden" {
  if (col.mobile) return col.mobile;
  if (col.key === "action" || col.key === "actions") return "footer";
  return index === 0 ? "title" : "field";
}

/** Placeholder glyphs a cell renders for "no value". */
const BLANK_TEXT = new Set(["", "—", "-", "–"]);

/**
 * True when a rendered cell carries no information — nothing at all, or
 * just a dash placeholder, possibly wrapped: `<span>—</span>`, a styled text,
 * `<TruncatedText text="—" />`. An element is looked through only when its
 * text is all it shows (a `text` prop or its children); one with neither (an
 * icon, `<Money value={0} />`) always counts as content.
 */
export function isBlankCell(node: React.ReactNode): boolean {
  if (node === null || node === undefined || typeof node === "boolean") return true;
  if (typeof node === "string") return BLANK_TEXT.has(node.trim());
  if (Array.isArray(node)) return node.every(isBlankCell);
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode; text?: unknown; value?: unknown };
    if (typeof node.type !== "string" && "value" in props) return false;
    if (typeof props.text === "string") return BLANK_TEXT.has(props.text.trim());
    if (props.children !== undefined) return isBlankCell(props.children);
    return false;
  }
  return false;
}

export type CellEntry = { key: string; header: string; node: React.ReactNode };

/** The non-blank cells of one slot, for one row. */
export function renderSlot<TData>(
  cols: ColumnDef<TData>[],
  row: TData,
  index: number,
): CellEntry[] {
  return cols
    .map((col) => ({
      key: col.key,
      header: col.header,
      node: col.cell(row, index),
    }))
    .filter((entry) => !isBlankCell(entry.node));
}
