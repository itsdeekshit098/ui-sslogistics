"use client";

import styled, { css } from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { PlainTable, PlainTableHeaderCell, PlainTableRow, PlainTableCell } from "@ui/components/plainTable";
import { List, ListItem } from "@ui/components/list";

export const Row = styled(ButtonBase)<{ $statusABSENT?: boolean; $statusHOLIDAY?: boolean; $statusPRESENT?: boolean }>`
  display: inline-flex;
  height: 1.25rem;
  width: 1.625rem;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  border-radius: calc(var(--radius) - 4px);
  ${(p) => (p.$statusABSENT && !p.$statusHOLIDAY && !p.$statusPRESENT) && css`
    background-color: var(--destructive-subtle);
  `}
  ${(p) => (p.$statusPRESENT) && css`
    background-color: var(--success-subtle);
  `}
  ${(p) => (p.$statusHOLIDAY && !p.$statusPRESENT) && css`
    background-color: var(--warning-subtle);
  `}
  font-size: 0.6875rem;
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$statusABSENT && !p.$statusHOLIDAY && !p.$statusPRESENT) && css`
    color: var(--destructive-subtle-foreground);
  `}
  ${(p) => (p.$statusPRESENT) && css`
    color: var(--success-subtle-foreground);
  `}
  ${(p) => (p.$statusHOLIDAY && !p.$statusPRESENT) && css`
    color: var(--warning-subtle-foreground);
  `}
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Text2 = styled(Text)<{ $includesShift?: boolean }>`
  height: 0.875rem;
  width: 0.375rem;
  border-radius: 2px;
  ${(p) => (!p.$includesShift) && css`
    background-color: var(--border);
  `}
  ${(p) => (p.$includesShift) && css`
    background-color: var(--success-subtle-foreground);
  `}
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 1rem;
  row-gap: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  gap: 0.125rem;
`;

export const Text3 = styled(Text)`
  height: 0.875rem;
  width: 0.375rem;
  border-radius: 2px;
  background-color: var(--success-subtle-foreground);
`;

export const Text4 = styled(Text)`
  height: 0.875rem;
  width: 0.375rem;
  border-radius: 2px;
  background-color: var(--border);
`;

export const Row5 = styled(Text)`
  display: inline-flex;
  height: 1rem;
  width: 1.25rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--radius) - 4px);
  background-color: var(--destructive-subtle);
  font-size: 0.625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--destructive-subtle-foreground);
`;

export const Row6 = styled(Text)`
  display: inline-flex;
  height: 1rem;
  width: 1.25rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--radius) - 4px);
  background-color: var(--warning-subtle);
  font-size: 0.625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--warning-subtle-foreground);
`;

export const Row7 = styled(Text)`
  display: inline-flex;
  height: 1rem;
  width: 1.25rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--radius) - 4px);
  background-color: var(--success-subtle);
  font-size: 0.625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--success-subtle-foreground);
`;

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box3 = styled(Box)`
  max-height: 70vh;
  overflow: auto;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
`;

export const StyledPlainTable = styled(PlainTable)`
  width: 100%;
  border-collapse: separate;
  --tw-border-spacing-x: 0rem;
  --tw-border-spacing-y: 0rem;
  border-spacing: var(--tw-border-spacing-x) var(--tw-border-spacing-y);
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const StyledPlainTableHeaderCell = styled(PlainTableHeaderCell)`
  position: sticky;
  top: 0rem;
  left: 0rem;
  z-index: 30;
  min-width: 9rem;
  border-right-style: var(--tw-border-style);
  border-right-width: 1px;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1rem;
  padding-block: 0.5rem;
  text-align: left;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const StyledPlainTableHeaderCell2 = styled(PlainTableHeaderCell)<{ $weekdayDate?: boolean; $dataToday?: boolean }>`
  position: sticky;
  top: 0rem;
  z-index: 20;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  ${(p) => (!p.$weekdayDate) && css`
    background-color: var(--card);
  `}
  ${(p) => (p.$weekdayDate) && css`
    background-color: var(--muted);
  `}
  padding-inline: 0.125rem;
  padding-block: 0.375rem;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
  ${(p) => (p.$dataToday) && css`
    --tw-shadow: inset 1px 0 0 var(--tw-shadow-color, var(--primary)), inset -1px 0 0 var(--tw-shadow-color, var(--primary));
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  `}
`;

export const Text5 = styled(Text)`
  display: block;
  font-size: 0.625rem;
  --tw-font-weight: 400;
  font-weight: 400;
`;

export const StyledPlainTableHeaderCell3 = styled(PlainTableHeaderCell)<{ $i?: boolean }>`
  position: sticky;
  top: 0rem;
  z-index: 20;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  ${(p) => (p.$i) && css`
    border-left-style: var(--tw-border-style);
    border-left-width: 1px;
  `}
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 0.625rem;
  padding-block: 0.5rem;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const StyledPlainTableRow = styled(PlainTableRow)`
  &:last-child>td {
    border-bottom-style: var(--tw-border-style);
    border-bottom-width: 0px;
  }
`;

export const StyledPlainTableCell = styled(PlainTableCell)`
  position: sticky;
  left: 0rem;
  z-index: 10;
  border-right-style: var(--tw-border-style);
  border-right-width: 1px;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1rem;
  padding-block: 0.375rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  white-space: nowrap;
  color: var(--foreground);
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const StyledPlainTableCell2 = styled(PlainTableCell)<{ $weekdayDate?: boolean; $dataToday?: boolean }>`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  ${(p) => (p.$weekdayDate) && css`
    background-color: var(--muted);
  `}
  padding-inline: 0.125rem;
  padding-block: 0.375rem;
  text-align: center;
  ${(p) => (p.$dataToday) && css`
    --tw-shadow: inset 1px 0 0 var(--tw-shadow-color, var(--primary)), inset -1px 0 0 var(--tw-shadow-color, var(--primary));
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  `}
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const StyledPlainTableCell3 = styled(PlainTableCell)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.625rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const StyledPlainTableCell4 = styled(PlainTableCell)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.625rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const StyledPlainTableCell5 = styled(PlainTableCell)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.625rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const StyledPlainTableCell6 = styled(PlainTableCell)<{ $totalsAbsent?: boolean }>`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.625rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  ${(p) => (p.$totalsAbsent) && css`
    --tw-font-weight: 600;
    font-weight: 600;
    color: var(--destructive);
  `}
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Row8 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.75rem;
  row-gap: 0.25rem;
  font-size: 0.6875rem;
  color: var(--muted-foreground);
`;

export const StyledList = styled(List)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Item = styled(ListItem)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  --tw-shadow: var(--card-shadow);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row9 = styled(ButtonBase)`
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 0.75rem;
  row-gap: 0.5rem;
  padding: 0.75rem;
  text-align: left;
`;

export const Text6 = styled(Text)`
  min-width: 0rem;
  flex: 1;
`;

export const Text7 = styled(Text)`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Text8 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text9 = styled(Text)`
  text-align: right;
  font-size: 0.6875rem;
  --tw-leading: 1.25;
  line-height: 1.25;
  color: var(--muted-foreground);
`;

export const Text10 = styled(Text)`
  display: block;
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text11 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Grid = styled(Text)`
  display: grid;
  width: 100%;
  gap: 0.125rem;
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.25rem;
  padding-inline: 0.75rem;
  padding-bottom: 0.75rem;
`;

export const Text12 = styled(Text)`
  text-align: center;
  font-size: 0.625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const Stack = styled(Text)<{ $weekdayDate?: boolean; $dateToday?: boolean }>`
  display: flex;
  min-height: 2.75rem;
  flex-direction: column;
  align-items: center;
  gap: 0.125rem;
  border-radius: var(--radius);
  ${(p) => (p.$weekdayDate) && css`
    background-color: var(--muted);
  `}
  padding-block: 0.25rem;
  font-size: 0.6875rem;
  color: var(--muted-foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
  ${(p) => (p.$dateToday) && css`
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    --tw-ring-color: var(--primary);
  `}
`;

export type LegendTone = "full" | "part" | "absent" | "leave" | "holiday";

const LEGEND_TONES = {
  full: css`
    background-color: var(--success-subtle-foreground);
  `,
  part: css`
    background-color: var(--success-subtle-foreground);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--success-subtle-foreground) 45%, transparent);
    }
  `,
  absent: css`
    background-color: var(--destructive);
  `,
  leave: css`
    background-color: var(--warning);
  `,
  holiday: css`
    background-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--warning) 50%, transparent);
    }
  `,
};

export const LegendSwatch = styled(Text)<{ $tone: LegendTone }>`
  height: 0.625rem;
  width: 0.625rem;
  border-radius: 2px;
  ${(p) => LEGEND_TONES[p.$tone]}
`;

export const Text13 = styled(Text)<{ $dateToday?: boolean; $notDaysDate?: boolean; $statusABSENT?: boolean; $statusLEAVE?: boolean; $statusHOLIDAY?: boolean; $driverShiftCount?: boolean }>`
  height: 0.875rem;
  border-radius: 2px;
  ${(p) => (!p.$dateToday && p.$notDaysDate) && css`
    background-color: var(--card);
  `}
  ${(p) => (!p.$dateToday && !p.$notDaysDate && p.$statusABSENT) && css`
    background-color: var(--destructive);
  `}
  ${(p) => (p.$dateToday) && css`
    background-color: var(--muted);
  `}
  ${(p) => (!p.$dateToday && !p.$notDaysDate && !p.$statusABSENT && !p.$statusLEAVE && !p.$statusHOLIDAY && p.$driverShiftCount) && css`
    background-color: var(--success-subtle-foreground);
  `}
  ${(p) => (!p.$dateToday && !p.$notDaysDate && !p.$statusABSENT && !p.$statusLEAVE && !p.$statusHOLIDAY && !p.$driverShiftCount) && css`
    background-color: var(--success-subtle-foreground);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--success-subtle-foreground) 45%, transparent);
    }
  `}
  ${(p) => (!p.$dateToday && !p.$notDaysDate && !p.$statusABSENT && p.$statusLEAVE) && css`
    background-color: var(--warning);
  `}
  ${(p) => (!p.$dateToday && !p.$notDaysDate && !p.$statusABSENT && !p.$statusLEAVE && p.$statusHOLIDAY) && css`
    background-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--warning) 50%, transparent);
    }
  `}
  ${(p) => (!p.$dateToday && p.$notDaysDate) && css`
    --tw-shadow: inset 0 0 0 1px var(--tw-shadow-color, var(--border));
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  `}
`;

export const StyledGrid = styled(Grid).attrs<{ $gridTemplateColumns: string | number }>((p) => ({ style: { "--gridTemplateColumns": p.$gridTemplateColumns } }))<{ $gridTemplateColumns: string | number }>`
  grid-template-columns: var(--gridTemplateColumns);
`;
