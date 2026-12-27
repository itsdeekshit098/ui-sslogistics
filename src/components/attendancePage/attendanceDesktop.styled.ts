"use client";

import styled, { css } from "styled-components";
import { Alert } from "@ui/components/alert";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { ButtonBase } from "@ui/components/buttonBase";
import { List, ListItem } from "@ui/components/list";
import { PlainTable, PlainTableCell, PlainTableHeaderCell } from "@ui/components/plainTable";
import { Paragraph, Text } from "@ui/components/text";
import { onHover } from "@ui/styles/mixins";
import { color, desktop } from "@ui/tokens/tokens";

export type MarkTone = "good" | "bad" | "warn";

const TONES = {
  good: css`
    background-color: ${color.successSubtle};
    color: ${color.successSubtleForeground};
    border-color: ${color.success};
  `,
  bad: css`
    background-color: ${color.destructiveSubtle};
    color: ${color.destructiveSubtleForeground};
    border-color: ${color.destructive};
  `,
  warn: css`
    background-color: ${color.warningSubtle};
    color: ${color.warningSubtleForeground};
    border-color: ${color.warning};
  `,
};

// ─── The day's bar: which day, and how many are marked ───

export const DayBar = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  padding: 1rem 1.25rem;
`;

export const DayPick = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
`;

export const DateButton = styled(Button)`
  min-width: 11.875rem;
  justify-content: flex-start;
  font-variant-numeric: tabular-nums;
`;

export const Marked = styled(Box)`
  display: flex;
  min-width: 16rem;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
`;

export const MarkedWords = styled(Box)`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
`;

export const Strong = styled(Text)`
  font-weight: 600;
`;

export const Quiet = styled(Text)`
  color: ${color.mutedForeground};
`;

export const Track = styled(Box)`
  display: flex;
  height: 0.5rem;
  overflow: hidden;
  border-radius: 4px;
  background-color: ${desktop.neutral};
`;

const SEGMENT = { good: color.success, bad: color.destructive, warn: color.warning };

export const Segment = styled(Text).attrs<{ $share: number }>((p) => ({ style: { "--share": `${p.$share}%` } }))<{ $share: number; $tone: MarkTone }>`
  width: var(--share);
  background-color: ${(p) => SEGMENT[p.$tone]};
`;

export const Strip = styled(Box)<{ $tone: "good" | "warn" }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.625rem 1.25rem;
  font-weight: 600;
  & > button {
    color: ${color.foreground};
  }
  ${(p) =>
    p.$tone === "good"
      ? css`
          background-color: ${color.successSubtle};
          color: ${color.successSubtleForeground};
        `
      : css`
          background-color: ${color.warningSubtle};
          color: ${color.warningSubtleForeground};
        `}
`;

export const Grow = styled(Text)`
  min-width: 0;
  flex: 1;
`;

export const Note = styled(Paragraph)`
  padding: 0.625rem 1.25rem;
  color: ${color.mutedForeground};
`;

export const Filters = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
`;

export const Problem = styled(Alert)`
  margin: 0 1.25rem 0.75rem;
`;

// ─── One row per driver ───

export const Rows = styled(List)`
  display: flex;
  flex-direction: column;
`;

const EDGE = { ...SEGMENT, none: "transparent" };

export const DriverRow = styled(ListItem)<{ $edge: MarkTone | "none" }>`
  display: flex;
  align-items: center;
  gap: 0.75rem 1.25rem;
  padding: 0.75rem 1.25rem 0.75rem 1rem;
  border-top: 1px solid ${desktop.lineSoft};
  border-left: 4px solid ${(p) => EDGE[p.$edge]};
  @media (width < 64rem) {
    flex-wrap: wrap;
  }
`;

export const Who = styled(Box)`
  display: flex;
  min-width: 9.375rem;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
  overflow-wrap: anywhere;
`;

export const Sub = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.125rem;
  color: ${color.mutedForeground};
`;

export const SubLink = styled(ButtonBase)`
  color: inherit;
  text-decoration: underline;
  text-decoration-color: ${desktop.linkLine};
  text-underline-offset: 3px;
  ${onHover(css`
    color: ${color.primary};
  `)}
`;

export const State = styled(Text)`
  width: 5.5rem;
  flex-shrink: 0;
  font-size: 0.8125rem;
  line-height: 1.125rem;
  font-weight: 600;
  color: ${color.destructiveSubtleForeground};
  /* The open buttons say it already where there is no room for the words. */
  @media (width < 80rem) {
    display: none;
  }
`;

export const Shifts = styled(Box)`
  display: flex;
  width: 15.125rem;
  flex-shrink: 0;
  gap: 0.375rem;
`;

export const Offs = styled(Shifts)`
  width: 15.75rem;
`;

/** Full day, a shift, Absent: 44px high so it is easy to hit. */
export const MarkButton = styled(ButtonBase)<{ $tone: MarkTone; $on: boolean; $wide?: "day" | "off" }>`
  height: 2.75rem;
  width: ${(p) => (p.$wide === "day" ? "5.75rem" : p.$wide === "off" ? "5rem" : "2.75rem")};
  border: 1px solid ${desktop.lineStrong};
  border-radius: ${desktop.radiusControl};
  background-color: ${desktop.field};
  color: ${desktop.neutralForeground};
  font-weight: 600;
  ${(p) => p.$on && TONES[p.$tone]}
  ${(p) =>
    !p.$on &&
    onHover(css`
      background-color: ${desktop.raised};
    `)}
  &:disabled {
    cursor: not-allowed;
    opacity: ${(p) => (p.$on ? 1 : 0.55)};
  }
`;

// ─── Unsaved marks: a dark bar that stays at the bottom of the screen ───

export const SaveBar = styled(Box)`
  position: sticky;
  bottom: 1rem;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem 0.75rem 1.25rem;
  border-radius: ${desktop.radiusCard};
  border: 1px solid ${desktop.navyLine};
  background-color: ${desktop.navy};
  color: ${desktop.navyText};
  box-shadow: ${desktop.menuShadow};
`;

export const SaveButtons = styled(Box)`
  display: flex;
  flex-shrink: 0;
  gap: 0.5rem;
`;

export const DarkButton = styled(Button)`
  border-color: transparent;
  background-color: transparent;
  color: ${desktop.navyText};
  ${onHover(css`
    background-color: ${desktop.navyLine};
    color: ${desktop.navyText};
  `)}
`;

export const Saved = styled(Alert)`
  position: sticky;
  bottom: 1rem;
  z-index: 20;
`;

// ─── The register: drivers down, days across ───

export const RegisterScroll = styled(Box)`
  max-height: 70vh;
  overflow: auto;
  border-top: 1px solid ${color.border};
`;

export const Register = styled(PlainTable)`
  width: 100%;
  min-width: 66rem;
  border-collapse: separate;
  border-spacing: 0;
  font-variant-numeric: tabular-nums;
`;

const dayFill = css<{ $sunday?: boolean; $today?: boolean }>`
  background-color: ${(p) => (p.$today ? desktop.selected : p.$sunday ? desktop.tableHead : color.card)};
`;

export const HeadCell = styled(PlainTableHeaderCell)<{ $sunday?: boolean; $today?: boolean; $first?: boolean }>`
  position: sticky;
  top: 0;
  z-index: ${(p) => (p.$first ? 30 : 20)};
  ${(p) => p.$first && "left: 0; min-width: 10.875rem; text-align: left;"}
  padding: ${(p) => (p.$first ? "0.5rem 0.75rem 0.5rem 1.25rem" : "0.5rem 0.125rem")};
  border-bottom: 1px solid ${color.border};
  ${dayFill}
  font-size: ${(p) => (p.$first ? "0.8125rem" : "0.75rem")};
  line-height: 1rem;
  font-weight: 600;
  text-align: ${(p) => (p.$first ? "left" : "center")};
  color: ${(p) => (p.$today ? desktop.selectedForeground : color.mutedForeground)};
`;

export const DayLink = styled(ButtonBase)`
  color: inherit;
  font: inherit;
  text-align: center;
  ${onHover(css`
    text-decoration: underline;
  `)}
`;

export const BodyCell = styled(PlainTableCell)<{ $sunday?: boolean; $today?: boolean; $name?: boolean }>`
  padding: ${(p) => (p.$name ? "0.5rem 0.75rem 0.5rem 1.25rem" : "0.375rem 0.125rem")};
  border-bottom: 1px solid ${desktop.lineSoft};
  ${dayFill}
  text-align: ${(p) => (p.$name ? "left" : "center")};
  ${(p) =>
    p.$name &&
    css`
      position: sticky;
      left: 0;
      z-index: 10;
      font-weight: 600;
      white-space: nowrap;
    `}
`;

export const Mark = styled(ButtonBase)<{ $tone?: MarkTone; $wide?: boolean }>`
  display: inline-flex;
  min-width: ${(p) => (p.$wide ? "1.5rem" : "1.125rem")};
  height: 1.5rem;
  align-items: center;
  justify-content: center;
  border-radius: ${desktop.radiusTick};
  font-size: 0.75rem;
  font-weight: 600;
  color: ${color.mutedForeground};
  ${(p) => p.$tone && TONES[p.$tone]}
`;

export const Legend = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem 1rem;
  font-size: 0.8125rem;
`;

export const Key = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
`;
