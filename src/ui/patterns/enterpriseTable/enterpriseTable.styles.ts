import { Skeleton } from "../../components/skeleton";
import styled, { css, type RuleSet } from "styled-components";
import { color, desktop, desktopType, fontWeight, mix, motion, radius, shadow, space } from "../../tokens/tokens";
import { Button } from "../../components/button";
import { SelectTrigger } from "../../components/select";
import { colorTransition, customScrollbar, desktopText, focusRing, onDesktop, onPhone, setLeading, text } from "../../styles/mixins";
import type { Align } from "./enterpriseTable.types";

/*
 * Layout notes
 * - The table has `table-layout: fixed`, and every column has a real pixel
 *   width (set on its header cell). That is what lets pinned columns stick at
 *   the right offset and lets a column be resized.
 * - A pinned cell is `position: sticky` with `left` / `right` set from the
 *   column's offset. Changing values go through CSS variables with `.attrs`.
 * - Stacking inside the table: pinned cells 2, header cells 3, pinned header
 *   cells 4. The frame is an isolated stacking context so none of it leaks.
 */

/**
 * A tint of `token` over the card colour, fully opaque. Pinned cells are
 * `position: sticky` and the table scrolls under them, so their background must
 * never be translucent (`mix()` blends with transparent, which would show the
 * scrolling cells through).
 */
const tint = (token: string, percent: number) => `color-mix(in srgb, ${token} ${percent}%, ${color.card})`;

const Z_PINNED = 2;
const Z_HEAD = 3;
const Z_HEAD_PINNED = 4;

export const Root = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[3]};
    min-width: 0;
  }
`;

// ═══ Toolbar and bulk bar ════════════════════════════════════════════════════

export const Toolbar = styled.div`
  @layer ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: ${space[2]};
  }
`;

export const ToolbarStart = styled.div`
  @layer ui {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: ${space[2]};
    min-width: 0;
  }
`;

export const ColumnsButton = styled(Button)`
  @layer ui {
    gap: ${space[2]};
  }
`;

export const ToolbarEnd = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[2]};
  }
`;

export const BulkBar = styled.div`
  @layer ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${space[3]};
    padding: ${space[2]} ${space[3]};
    border-radius: ${radius.base};
    border: 1px solid ${mix(color.primary, 30)};
    background-color: ${mix(color.primary, 8)};
    color: ${color.foreground};
    ${text("sm")}
  }
`;

export const BulkCount = styled.span`
  @layer ui {
    font-weight: ${fontWeight.medium};
  }
`;

export const BulkActions = styled.div`
  @layer ui {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    gap: ${space[2]};
  }
`;

// ═══ Frame and scroller ══════════════════════════════════════════════════════

export const Frame = styled.div`
  @layer ui {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: ${radius.base};
    border: 1px solid ${color.border};
    background-color: ${color.card};
    box-shadow: ${shadow.card};
  }
  ${onDesktop(css`
    border-radius: ${desktop.radiusCard};
  `)}
`;

export const Scroller = styled.div.attrs<{ $height?: string }>((p) => ({
  style: p.$height ? { "--et-height": p.$height } : undefined,
}))<{ $height?: string }>`
  @layer ui {
    position: relative;
    width: 100%;
    overflow: auto;
    ${(p) => p.$height && "max-height: var(--et-height);"}
    ${customScrollbar}
  }
`;

export const Grid = styled.table.attrs<{ $width: number }>((p) => ({
  style: { "--et-width": `${p.$width}px` },
}))<{ $width: number; $fit?: boolean }>`
  @layer ui {
    table-layout: ${(p) => (p.$fit ? "auto" : "fixed")};
    border-collapse: separate;
    border-spacing: 0;
    width: ${(p) => (p.$fit ? "100%" : "var(--et-width)")};
    min-width: 100%;
    ${text("sm")}
    color: ${color.foreground};
  }
`;

// ═══ Cells ═══════════════════════════════════════════════════════════════════

type CellProps = {
  $align?: Align;
  $pin?: "left" | "right";
  /** The pinned column nearest the scrolling columns: it draws the divider. */
  $edge?: boolean;
  $offset?: number;
  $dense?: boolean;
  $css?: RuleSet<object>;
};

const pinnedRules = (head: boolean) => css<CellProps>`
  ${(p) =>
    p.$pin &&
    css`
      position: sticky;
      z-index: ${head ? Z_HEAD_PINNED : Z_PINNED};
      ${p.$pin === "left" ? "left: var(--et-offset);" : "right: var(--et-offset);"}
      ${p.$edge &&
      (p.$pin === "left"
        ? css`
            border-right: 1px solid ${color.border};
          `
        : css`
            border-left: 1px solid ${color.border};
          `)}
    `}
`;

const offsetAttrs = (p: CellProps) => (p.$pin ? { style: { "--et-offset": `${p.$offset ?? 0}px` } } : {});

/* The first and last columns line up with the card's 20px edge. */
const edgeCells = css`
  &:first-child {
    padding-left: ${space[5]};
  }
  &:last-child {
    padding-right: ${space[5]};
  }
`;

export const HeadRow = styled.tr`
  @layer ui {
    background-color: ${color.muted};
  }
`;

export const Th = styled.th.attrs<CellProps & { $size?: number; $sticky?: boolean }>((p) => ({
  style: { ...(p.$size === undefined ? {} : { width: `${p.$size}px` }), ...(offsetAttrs(p).style ?? {}) },
}))<CellProps & { $size?: number; $sticky?: boolean; $dragOver?: boolean }>`
  @layer ui {
    position: relative;
    box-sizing: border-box;
    padding: 0;
    height: ${(p) => (p.$dense ? space[9] : space[11])};
    background-color: ${color.muted};
    border-bottom: 1px solid ${color.border};
    text-align: ${(p) => p.$align ?? "left"};
    font-weight: ${fontWeight.medium};
    color: ${color.mutedForeground};
    ${text("caption")}
    white-space: nowrap;
    user-select: none;
    ${(p) =>
      p.$sticky &&
      css`
        position: sticky;
        top: 0;
        z-index: ${Z_HEAD};
      `}
    ${pinnedRules(true)}
    ${(p) => p.$dragOver && `box-shadow: inset 2px 0 0 ${color.primary};`}
    &:focus-visible {
      ${focusRing}
      z-index: 5;
    }
  }
  ${(p) =>
    onDesktop(css`
      height: ${p.$dense ? space[9] : "2.375rem"};
      background-color: ${desktop.tableHead};
      ${desktopText(desktopType.smallStrong)}
      &:first-child > div {
        padding-left: ${space[5]};
      }
      &:last-child > div {
        padding-right: ${space[5]};
      }
    `)}
  ${(p) => p.$css}
`;

export const HeadInner = styled.div<{ $align?: Align }>`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: ${(p) => (p.$align === "right" ? "flex-end" : p.$align === "center" ? "center" : "flex-start")};
    gap: ${space[1]};
    height: 100%;
    padding-inline: ${space[3]};
    min-width: 0;
  }
  ${onDesktop(css`
    padding-inline: ${space[3.5]};
    /* Closer columns on a small laptop, so dates and names keep their room. */
    @media (width < 72rem) {
      padding-inline: ${space[2]};
    }
  `)}
`;

export const SortButton = styled.button`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[1.5]};
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    border-radius: ${radius.xs};
    &:focus-visible {
      ${focusRing}
    }
    &:disabled {
      cursor: default;
    }
  }
`;

export const HeadLabel = styled.span`
  @layer ui {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const SortGlyph = styled.span<{ $active: boolean }>`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    color: ${(p) => (p.$active ? color.primary : color.mutedForeground)};
    opacity: ${(p) => (p.$active ? "100%" : "40%")};
  }
`;

export const SortRank = styled.span`
  @layer ui {
    ${text("caption")}
    color: ${color.primary};
  }
`;

export const IconButton = styled.button<{ $active?: boolean }>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: ${space[6]};
    height: ${space[6]};
    padding: 0;
    border: 0;
    border-radius: ${radius.xs};
    background: ${(p) => (p.$active ? mix(color.primary, 14) : "none")};
    color: ${(p) => (p.$active ? color.primary : color.mutedForeground)};
    cursor: pointer;
    ${colorTransition}
    &:hover {
      color: ${color.foreground};
    }
    &:focus-visible {
      ${focusRing}
    }
    &:disabled {
      opacity: 40%;
      cursor: default;
    }
  }
`;

export const DragHandle = styled(IconButton)`
  @layer ui {
    cursor: grab;
    touch-action: none;
    &:active {
      cursor: grabbing;
    }
  }
`;

export const Resizer = styled.div<{ $active?: boolean }>`
  @layer ui {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
    width: 9px;
    height: 100%;
    cursor: col-resize;
    touch-action: none;
    user-select: none;
    &::after {
      content: "";
      position: absolute;
      top: 25%;
      right: 3px;
      width: 2px;
      height: 50%;
      border-radius: 1px;
      background-color: ${(p) => (p.$active ? color.primary : color.border)};
      transition: background-color ${motion.duration} ${motion.easing};
    }
    &:hover::after,
    &:focus-visible::after {
      background-color: ${color.primary};
    }
    &:focus-visible {
      outline-style: none;
    }
  }
`;

export const Row = styled.tr<{
  $selected?: boolean;
  $clickable?: boolean;
  $striped?: boolean;
  $dropEdge?: "above" | "below";
  $dragging?: boolean;
  $css?: RuleSet<object>;
}>`
  @layer ui {
    background-color: ${color.card};
    ${(p) => p.$striped && `background-color: ${tint(color.muted, 40)};`}
    ${(p) => p.$selected && `background-color: ${tint(color.primary, 8)};`}
    ${(p) => p.$clickable && "cursor: pointer;"}
    ${(p) => p.$dragging && "opacity: 50%;"}
    ${(p) => p.$dropEdge === "above" && `box-shadow: inset 0 2px 0 ${color.primary};`}
    ${(p) => p.$dropEdge === "below" && `box-shadow: inset 0 -2px 0 ${color.primary};`}
    ${colorTransition}
    &:hover > td {
      background-color: ${(p) => (p.$selected ? tint(color.primary, 12) : tint(color.muted, 60))};
    }
  }
  ${(p) => p.$css}
`;

export const Td = styled.td.attrs<CellProps>((p) => offsetAttrs(p))<
  CellProps & {
    $truncate?: boolean;
    $tabular?: boolean;
    $depth?: number;
    $selected?: boolean;
    $striped?: boolean;
    $spanned?: boolean;
  }
>`
  @layer ui {
    box-sizing: border-box;
    padding: ${(p) => (p.$dense ? `${space[1.5]} ${space[3]}` : `${space[3]} ${space[3]}`)};
    border-bottom: 1px solid ${color.border};
    background-color: ${(p) =>
      p.$selected ? tint(color.primary, 8) : p.$striped ? tint(color.muted, 40) : color.card};
    text-align: ${(p) => p.$align ?? "left"};
    vertical-align: ${(p) => (p.$spanned ? "top" : "middle")};
    ${setLeading(1.45)}
    ${(p) =>
      p.$truncate &&
      css`
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `}
    ${(p) => p.$tabular && "font-variant-numeric: tabular-nums;"}
    ${pinnedRules(false)}
    &:focus-visible {
      ${focusRing}
      z-index: 5;
    }
    ${onPhone(css`
      padding-inline: ${space[2.5]};
    `)}
  }
  ${onDesktop(css`
    padding-inline: ${space[3.5]};
    /* Closer columns on a small laptop, so dates and names keep their room. */
    @media (width < 72rem) {
      padding-inline: ${space[2]};
    }
    ${edgeCells}
    border-bottom-color: ${desktop.lineSoft};
  `)}
  ${(p) => p.$css}
`;

export const Indent = styled.span.attrs<{ $depth: number }>((p) => ({
  style: { "--et-depth": String(p.$depth) },
}))<{ $depth: number }>`
  @layer ui {
    display: inline-block;
    width: calc(var(--et-depth) * ${space[4]});
    flex-shrink: 0;
  }
`;

export const CellFlex = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[1]};
    min-width: 0;
  }
`;

export const CellText = styled.span`
  @layer ui {
    min-width: 0;
    overflow: hidden;
    text-overflow: inherit;
  }
`;

export const ExpandRow = styled.tr`
  @layer ui {
    background-color: ${tint(color.muted, 30)};
  }
`;

export const ExpandCell = styled.td`
  @layer ui {
    padding: 0;
    border-bottom: 1px solid ${color.border};
    background-color: ${tint(color.muted, 30)};
  }
`;

/**
 * The detail panel. The row it sits in spans every column, which can be wider
 * than the screen; the panel is as wide as the visible area and sticks to the
 * left, so it stays in view while the columns scroll.
 */
export const ExpandInner = styled.div.attrs<{ $view: number }>((p) => ({
  style: p.$view ? { "--et-view": `${p.$view}px` } : undefined,
}))<{ $view: number }>`
  @layer ui {
    box-sizing: border-box;
    position: sticky;
    left: 0;
    width: var(--et-view, 100%);
    padding: ${space[4]};
    ${onPhone(css`
      padding: ${space[3]};
    `)}
  }
`;

export const StateCell = styled.td`
  @layer ui {
    padding: ${space[10]} ${space[4]};
    text-align: center;
    color: ${color.mutedForeground};
  }
`;

// ═══ Footer row ══════════════════════════════════════════════════════════════

export const FootRow = styled.tr``;

export const Tf = styled.td.attrs<CellProps & { $sticky?: boolean }>((p) => offsetAttrs(p))<
  CellProps & { $sticky?: boolean; $tabular?: boolean }
>`
  @layer ui {
    box-sizing: border-box;
    padding: ${(p) => (p.$dense ? `${space[1.5]} ${space[3]}` : `${space[3]} ${space[3]}`)};
    border-top: 1px solid ${color.border};
    background-color: ${color.muted};
    font-weight: ${fontWeight.medium};
    text-align: ${(p) => p.$align ?? "left"};
    ${(p) => p.$tabular && "font-variant-numeric: tabular-nums;"}
    ${(p) =>
      p.$sticky &&
      css`
        position: sticky;
        bottom: 0;
        z-index: ${Z_HEAD};
      `}
    ${pinnedRules(true)}
  }
  ${onDesktop(css`
    padding-inline: ${space[3.5]};
    /* Closer columns on a small laptop, so dates and names keep their room. */
    @media (width < 72rem) {
      padding-inline: ${space[2]};
    }
    ${edgeCells}
    background-color: ${desktop.foot};
    font-weight: ${fontWeight.semibold};
  `)}
`;

// ═══ Editable cells ══════════════════════════════════════════════════════════

export const EditableValue = styled.span`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[1.5]};
    min-width: 0;
    cursor: text;
  }
`;

export const EditHint = styled.span`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    color: ${color.mutedForeground};
    opacity: 0;
    transition: opacity ${motion.duration} ${motion.easing};
    td:hover &,
    td:focus-visible & {
      opacity: 100%;
    }
  }
`;

export const Editor = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[1]};
  }
`;

const fieldBase = css<{ $invalid?: boolean }>`
  box-sizing: border-box;
  width: 100%;
  height: 2rem;
  padding-inline: ${space[2]};
  border: 1px solid ${(p) => (p.$invalid ? color.destructive : color.input)};
  border-radius: ${radius.input};
  background-color: ${color.background};
  color: ${color.foreground};
  font: inherit;
  &:focus-visible {
    ${focusRing}
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const EditInput = styled.input<{ $invalid?: boolean }>`
  @layer ui {
    ${fieldBase}
  }
`;

export const EditSelect = styled.select<{ $invalid?: boolean }>`
  @layer ui {
    ${fieldBase}
  }
`;

export const EditError = styled.span`
  @layer ui {
    ${text("caption")}
    color: ${color.destructive};
  }
`;

// ═══ Popovers: column menu and header filter ═════════════════════════════════

export const PopBody = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[2]};
    padding: ${space[3]};
    min-width: 12rem;
    max-width: 18rem;
    max-height: 20rem;
    overflow-y: auto;
  }
`;

export const PopTitle = styled.div`
  @layer ui {
    ${text("caption")}
    font-weight: ${fontWeight.medium};
    color: ${color.mutedForeground};
  }
`;

export const PopRow = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${space[2]};
  }
`;

export const ChoiceButton = styled.button<{ $active: boolean }>`
  @layer ui {
    display: flex;
    width: 100%;
    padding: ${space[1.5]} ${space[2]};
    border: 0;
    border-radius: ${radius.sm};
    background: ${(p) => (p.$active ? mix(color.primary, 12) : "none")};
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    &:hover {
      background-color: ${mix(color.muted, 70)};
    }
    &:focus-visible {
      ${focusRing}
    }
  }
`;

// ═══ Pagination footer ═══════════════════════════════════════════════════════

export const PageBar = styled.div`
  @layer ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: ${space[3]};
    padding: ${space[2.5]} ${space[3]};
    border-top: 1px solid ${color.border};
    background-color: ${color.card};
    ${text("sm")}
    color: ${color.mutedForeground};
    ${onPhone(css`
      justify-content: center;
    `)}
  }
  ${onDesktop(css`
    padding: ${space[3]} ${space[5]};
    border-top-color: ${desktop.lineSoft};
    ${desktopText(desktopType.small)}
  `)}
`;

export const PageSize = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[2]};
  }
`;

export const PageSizeTrigger = styled(SelectTrigger)`
  @layer ui {
    width: 4.5rem;
  }
`;

export const PageControls = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[1]};
  }
`;

export const PageStatus = styled.span`
  @layer ui {
    min-width: 6rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
`;

/** Announces changes to assistive technology without drawing anything. */
export const Live = styled.div`
  @layer ui {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
`;

/** The buttons of a row's actions column, at its right end. */
export const ActionCell = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: ${space[2]};
    color: ${color.mutedForeground};
  }
`;

/** Where a cell's words will be while loading: on desktop a thin bar, in a row of the same height. */
export const LoadingBar = styled(Skeleton)<{ $dense: boolean }>`
  ${onDesktop<{ $dense: boolean }>(css<{ $dense: boolean }>`
    &&& {
      width: 70%;
      height: 14px;
      margin-block: ${(p) => (p.$dense ? "3px" : "9px")};
      border-radius: ${desktop.radiusTick};
    }
  `)}
`;
