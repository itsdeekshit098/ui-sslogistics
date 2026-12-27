import styled, { css, type RuleSet } from "styled-components";
import {
  color,
  desktop,
  desktopType,
  fontSize,
  fontWeight,
  mix,
  motion,
  phone,
  phoneType,
  radius,
  shadow,
  space,
} from "../../tokens/tokens";
import { colorTransition, desktopText, onDesktop, phoneText, stack, text, tapArea } from "../../styles/mixins";
import { toneColors, type Tone } from "../../styles/tone";

type Align = "left" | "center" | "right";

const mutedChevron = css`
  flex-shrink: 0;
  color: ${mix(color.mutedForeground, 60)};
`;

// ═══ Desktop table ═══════════════════════════════════════════════════════════

/** The bordered frame. Only from md up; phones get cards instead. */
export const Frame = styled.div<{ $maxHeight?: string | number }>`
  @layer ui {
    display: none;
    width: 100%;
    overflow: hidden;
    border-radius: ${desktop.radiusCard};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.border};
    background-color: ${color.card};
    box-shadow: ${shadow.card};

    ${(p) =>
      p.$maxHeight !== undefined &&
      css`
        max-height: ${typeof p.$maxHeight === "number" ? `${p.$maxHeight}px` : p.$maxHeight};
        overflow-y: auto;
      `}
  }

  ${onDesktop(css`
    display: block;
  `)}
`;

export const ScrollX = styled.div`
  @layer ui {
    width: 100%;
    overflow-x: auto;
  }
`;

export const Grid = styled.table`
  @layer ui {
    width: 100%;
    border-collapse: collapse;
    ${text("sm")}
  }
`;

export const Head = styled.thead<{ $sticky: boolean }>`
  @layer ui {
    ${(p) =>
      p.$sticky &&
      css`
        position: sticky;
        top: 0;
        z-index: 2;
      `}
  }
`;

export const HeadRow = styled.tr`
  @layer ui {
    border-bottom-style: solid;
    border-bottom-width: 1px;
    border-bottom-color: ${color.border};
    background-color: ${desktop.tableHead};
  }
`;

/* The first and last columns line up with the card's 20px edge. */
const edgeCells = css`
  padding-inline: ${space[3.5]};
  &:first-child {
    padding-left: ${space[5]};
  }
  &:last-child {
    padding-right: ${space[5]};
  }
`;

const headCell = css`
  background-color: ${desktop.tableHead};
  ${edgeCells}
  padding-block: ${space[2.5]};
  ${desktopText(desktopType.smallStrong)}
  color: ${color.mutedForeground};
`;

export const Th = styled.th<{
  $align: Align;
  $sortable: boolean;
  $width?: string;
  $minWidth?: string;
}>`
  @layer ui {
    ${headCell}
    white-space: nowrap;
    user-select: none;
    text-align: ${(p) => p.$align};
    ${(p) => p.$sortable && "cursor: pointer;"}
    ${(p) => p.$width && `width: ${p.$width};`}
    ${(p) => p.$minWidth && `min-width: ${p.$minWidth};`}
  }
`;

export const ThTrailing = styled.th`
  @layer ui {
    ${headCell}
    text-align: right;
  }
`;

export const ThInner = styled.span`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[1.5]};
  }
`;

export const SortGlyph = styled.span<{ $active: boolean }>`
  @layer ui {
    display: inline-flex;
    flex-direction: column;
    gap: 1px;
    transition-property: opacity;
    transition-timing-function: ${motion.easing};
    transition-duration: ${motion.duration};
    color: ${(p) => (p.$active ? color.primary : color.mutedForeground)};
    opacity: ${(p) => (p.$active ? "100%" : "30%")};
  }
`;

export const BodyRow = styled.tr<{ $clickable: boolean; $striped: boolean; $css?: RuleSet<object> }>`
  @layer ui {
    border-bottom-style: solid;
    border-bottom-width: 1px;
    border-bottom-color: ${desktop.lineSoft};

    &:last-child {
      border-bottom-width: 0;
    }

    ${colorTransition}

    ${(p) =>
      p.$clickable &&
      css`
        cursor: pointer;

        @media (hover: hover) {
          &:hover {
            background-color: ${desktop.foot};
          }
        }
      `}

    ${(p) => p.$striped && `background-color: ${desktop.foot};`}
  }
  /* A caller's own rules (rowCss / column css): unlayered, so they win over the layer above. */
  ${(p) => p.$css}
`;

export const Td = styled.td<{ $dense: boolean; $align: Align; $css?: RuleSet<object> }>`
  @layer ui {
    padding-block: ${(p) => (p.$dense ? space[2] : space[3])};
    ${edgeCells}
    vertical-align: middle;
    /* Digits are the same width, so a column of amounts lines up. */
    font-variant-numeric: tabular-nums;
    line-height: ${desktopType.body.leading};
    color: ${color.foreground};
    text-align: ${(p) => p.$align};
  }
  /* A caller's own rules (rowCss / column css): unlayered, so they win over the layer above. */
  ${(p) => p.$css}
`;

export const TdTrailing = styled.td<{ $dense: boolean }>`
  @layer ui {
    padding-block: ${(p) => (p.$dense ? space[2] : space[3])};
    ${edgeCells}
    text-align: right;
  }
`;

export const TrailingRow = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: ${space[2]};
  }
`;

export const ActionGroup = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[2]};
  }
`;

export const RowChevron = styled.span`
  @layer ui {
    display: inline-flex;
    ${mutedChevron}
  }
`;

export const EmptyBox = styled.div`
  @layer ui {
    padding: ${space[12]};
    text-align: center;
  }
`;

export const EmptyColumn = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${space[3]};
    color: ${color.mutedForeground};
  }
`;

export const EmptyText = styled.p`
  @layer ui {
    font-size: ${fontSize.sm};
    font-weight: ${fontWeight.medium};
  }
`;

// ─── Loading placeholders ────────────────────────────────────────────────────

export const SkeletonRow = styled.tr`
  @layer ui {
    border-bottom-style: solid;
    border-bottom-width: 1px;
    border-bottom-color: ${desktop.lineSoft};
  }
`;

export const SkeletonCell = styled.td`
  @layer ui {
    ${edgeCells}
    padding-block: ${space[3]};
  }

  /* Desktop: thin bars where the words will be; the row keeps its height. */
  ${onDesktop(css`
    & > [data-ui="skeleton"] {
      width: 70%;
      height: 14px;
      margin-block: 9px;
      border-radius: ${desktop.radiusTick};
    }
  `)}
`;


// ─── Row action buttons ──────────────────────────────────────────────────────

export const ActionBtn = styled.button<{ $danger: boolean; $disabled: boolean }>`
  @layer ui {
    /* A destructive action stands apart, so it is not hit while aiming for its neighbour. */
    margin-left: ${(p) => (p.$danger ? space[3] : "0")};
    display: inline-flex;
    height: ${space[9]};
    width: ${space[9]};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${desktop.radiusControl};
    transition-property: color, background-color, box-shadow;
    transition-timing-function: ${motion.easing};
    transition-duration: ${motion.duration};

    &:focus-visible {
      outline-style: none;
      box-shadow:
        0 0 0 2px ${color.card},
        0 0 0 4px ${color.ring};
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 40%;
    }

    ${(p) =>
      p.$danger
        ? css`
            color: ${color.destructive};

            @media (hover: hover) {
              &:hover {
                background-color: ${color.destructiveSubtle};
              }
            }
          `
        : css`
            color: ${color.mutedForeground};

            @media (hover: hover) {
              &:hover {
                background-color: ${color.accent};
                color: ${color.accentForeground};
              }
            }
          `}

    ${(p) =>
      !p.$disabled &&
      css`

        &:active {
          scale: 95%;
        }
      `}
  }
`;

/** Wraps a disabled action so a tooltip can explain why. */
export const DisabledWrap = styled.span`
  @layer ui {
    display: inline-block;
    cursor: not-allowed;
  }
`;

export const DisabledInner = styled.span`
  @layer ui {
    pointer-events: none;
    display: inline-flex;
  }
`;

// ═══ Phone cards ═════════════════════════════════════════════════════════════

export const CardList = styled.div<{ $timeline: boolean; $loading: boolean }>`
  @layer ui {
    ${(p) =>
      p.$timeline
        ? css`
            margin-left: ${space[1.5]};
            border-left-style: solid;
            border-left-width: 2px;
            border-left-color: ${color.border};
          `
        : css`
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border-radius: ${radius.phoneCard};
            border-width: 1px;
            border-style: solid;
            border-color: ${color.border};
            background-color: ${color.card};
          `}

    ${(p) =>
      p.$loading &&
      css`
        opacity: 70%;
        transition-property: opacity;
        transition-timing-function: ${motion.easing};
        transition-duration: ${motion.duration};
      `}
  }

  ${onDesktop(css`
    display: none;
  `)}
`;

export const Card = styled.div<{ $clickable: boolean; $css?: RuleSet<object> }>`
  @layer ui {
    /* Same reason as TimelineRow: long unbroken text wraps. */
    overflow-wrap: anywhere;
    background-color: ${color.card};
    padding-inline: ${space[3.5]};
    padding-block: ${space[3]};
    -webkit-tap-highlight-color: transparent;

    /* Rows share one card, split by a line. */
    & + & {
      border-top-width: 1px;
      border-top-style: solid;
      border-top-color: ${color.border};
    }

    ${(p) =>
      p.$clickable &&
      css`
        cursor: pointer;

        &:active {
          background-color: ${mix(color.muted, 60)};
        }
      `}

    &:focus-visible {
      outline: 2px solid ${color.ring};
      outline-offset: -2px;
    }
  }
  /* A caller's own rules (rowCss / column css): unlayered, so they win over the layer above. */
  ${(p) => p.$css}
`;

export const CardHeader = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-start;
    gap: ${space[3]};
  }
`;

export const CardBody = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-start;
    gap: ${space[2]};
  }
`;

export const Grow = styled.div`
  @layer ui {
    min-width: 0;
    flex: 1;
  }
`;

export const Titles = styled.div`
  @layer ui {
    min-width: 0;
    flex: 1;
    ${stack(space[0.5])}
  }
`;

export const Title = styled.div<{ $timeline: boolean }>`
  @layer ui {
    font-size: ${fontSize.phoneBody};
    font-weight: ${(p) => (p.$timeline ? fontWeight.semibold : fontWeight.semibold)};
    color: ${color.foreground};
  }
`;

export const Subtitle = styled.div`
  @layer ui {
    font-size: ${fontSize.caption};
    line-height: 1.4;
    color: ${color.mutedForeground};
  }
`;

export const Side = styled.div`
  @layer ui {
    display: flex;
    max-width: 50%;
    flex-shrink: 0;
    flex-direction: column;
    align-items: flex-end;
    gap: ${space[1]};
    text-align: right;
    ${text("sm")}
  }
`;

export const MenuButton = styled.button`
  ${tapArea}
  @layer ui {
    margin-right: calc(${space[2]} * -1);
    margin-top: calc(${space[1.5]} * -1);
    display: flex;
    height: ${space[9]};
    width: ${space[9]};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${radius.base};
    color: ${color.mutedForeground};
    ${colorTransition}

    @media (hover: hover) {
      &:hover {
        background-color: ${color.muted};
      }
    }

    &:active {
      background-color: ${color.muted};
    }
  }
`;

export const CardChevron = styled.span`
  @layer ui {
    margin-top: ${space[0.5]};
    display: inline-flex;
    ${mutedChevron}
  }
`;

export const FooterRow = styled.div<{ $timeline: boolean }>`
  @layer ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: ${space[2]};

    ${(p) =>
      p.$timeline
        ? css`
            margin-top: ${space[2]};
          `
        : css`
            margin-top: ${space[3]};
            border-top-style: solid;
            border-top-width: 1px;
            border-top-color: ${color.border};
            padding-top: ${space[3]};
          `}
  }
`;

export const MinZero = styled.div`
  @layer ui {
    min-width: 0;
  }
`;

export const Fields = styled.dl`
  @layer ui {
    margin-top: ${space[1.5]};
    display: flex;
    flex-wrap: wrap;
    column-gap: ${space[4]};
    row-gap: ${space[1]};

    & > * {
      display: flex;
      align-items: baseline;
      gap: ${space[1.5]};
    }
  }
`;

export const FieldLabel = styled.dt`
  @layer ui {
    flex-shrink: 0;
    font-size: ${fontSize.caption};
    color: ${color.mutedForeground};
  }
`;

export const FieldValue = styled.dd`
  @layer ui {
    min-width: 0;
    font-size: ${fontSize.caption};
    font-weight: ${fontWeight.medium};
    color: ${color.foreground};
  }
`;

// ─── Timeline layout ─────────────────────────────────────────────────────────

export const TimelineItem = styled.div`
  @layer ui {
    position: relative;
    padding-bottom: ${space[5]};
    padding-left: ${space[5]};

    &:last-child {
      padding-bottom: 0;
    }
  }
`;

export const TimelineDot = styled.span`
  @layer ui {
    position: absolute;
    left: calc(7px * -1);
    top: ${space[1.5]};
    height: ${space[3]};
    width: ${space[3]};
    border-radius: 9999px;
    border-width: 2px;
    border-style: solid;
    border-color: ${color.background};
    background-color: ${color.primary};
  }
`;

export const TimelineRow = styled.div<{ $clickable: boolean; $css?: RuleSet<object> }>`
  @layer ui {
    border-radius: ${radius.base};
    /* A long unbroken value (a reference number, pasted text) wraps instead of
       running off the screen. Inherited by everything inside the row. */
    overflow-wrap: anywhere;

    ${(p) =>
      p.$clickable &&
      css`
        cursor: pointer;

        &:active {
          background-color: ${mix(color.muted, 50)};
        }
      `}
  }
  /* A caller's own rules (rowCss / column css): unlayered, so they win over the layer above. */
  ${(p) => p.$css}
`;

export const TimelineFields = styled.dl`
  @layer ui {
    margin-top: ${space[1.5]};
    display: flex;
    flex-wrap: wrap;
    column-gap: ${space[4]};
    row-gap: ${space[1]};
    ${text("xs")}
  }
`;

export const TimelineField = styled.div`
  @layer ui {
    display: flex;
    min-width: 0;
    align-items: baseline;
    gap: ${space[1.5]};
  }
`;

export const TimelineLabel = styled.dt`
  @layer ui {
    /* Keeps its width when the value beside it is a long unbroken string. */
    flex-shrink: 0;
    color: ${color.mutedForeground};
  }
`;

export const TimelineValue = styled.dd`
  @layer ui {
    min-width: 0;
    color: ${color.foreground};
  }
`;

// ─── Phone states ────────────────────────────────────────────────────────────

export const SkeletonCardBox = styled.div`
  @layer ui {
    & + & {
      border-top-width: 1px;
      border-top-style: solid;
      border-top-color: ${color.border};
    }
    padding-inline: ${space[3.5]};
    padding-block: ${space[3]};
    ${stack(space[3])}
  }
`;

export const SkeletonSplit = styled.div`
  @layer ui {
    display: flex;
    justify-content: space-between;
    gap: ${space[4]};
  }
`;

export const SkeletonGrid = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${space[3]};
  }
`;

export const EmptyCard = styled.div`
  @layer ui {
    border-radius: ${radius.phoneCard};
    border-width: 1px;
    border-style: dashed;
    border-color: ${color.border};
    background-color: ${color.card};
    padding: ${space[8]};
    text-align: center;
  }

  ${onDesktop(css`
    display: none;
  `)}
`;

export const EmptyCardColumn = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${space[4]};
    color: ${color.mutedForeground};
  }
`;

export const EmptyCardIcon = styled.span`
  @layer ui {
    display: flex;
    height: ${space[16]};
    width: ${space[16]};
    align-items: center;
    justify-content: center;
    border-radius: ${radius.phoneCard};
    background-color: ${color.border};
  }
`;

export const EmptyCardText = styled.p`
  @layer ui {
    ${text("base")}
    font-weight: ${fontWeight.semibold};
    color: ${color.foreground};
  }
`;

// ─── Phone action sheet ──────────────────────────────────────────────────────

/** The "⋯" sheet's actions: one white card of rows, each with a tinted icon tile (v2 sheet look). */
export const SheetMenu = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[1]};
    padding: ${space[2]};
    border-radius: ${phone.radiusCard};
    background-color: ${color.card};
  }
`;

export const MenuItem = styled.button<{ $danger: boolean }>`
  @layer ui {
    display: flex;
    min-height: ${phone.rowMin};
    width: 100%;
    align-items: center;
    gap: ${space[3]};
    border-radius: ${radius.base};
    padding-inline: ${space[2]};
    padding-block: ${space[1.5]};
    text-align: left;
    ${phoneText(phoneType.row)}
    color: ${(p) => (p.$danger ? color.destructive : color.foreground)};
    ${colorTransition}

    &:active {
      background-color: ${color.muted};
    }

    &:disabled {
      color: ${color.mutedForeground};
    }
  }
`;

export const MenuIcon = styled.span<{ $tone: Tone }>`
  @layer ui {
    display: flex;
    height: ${phone.iconTile};
    width: ${phone.iconTile};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${phone.radiusIcon};
    background-color: ${(p) => toneColors[p.$tone].subtle};
    color: ${(p) => toneColors[p.$tone].onSubtle};

    & svg {
      height: 1.25rem;
      width: 1.25rem;
    }
  }
`;

export const MenuText = styled.span`
  @layer ui {
    min-width: 0;
  }
`;

export const Block = styled.span`
  @layer ui {
    display: block;
  }
`;

export const MenuReason = styled.span`
  @layer ui {
    display: block;
    ${phoneText(phoneType.secondary)}
    font-weight: ${fontWeight.normal};
    color: ${color.mutedForeground};
  }
`;

