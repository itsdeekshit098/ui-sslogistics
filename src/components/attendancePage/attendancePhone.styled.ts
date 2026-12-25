"use client";

import type React from "react";
import { media } from "@ui/tokens/media";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text } from "@ui/components/text";
import { tapArea } from "@ui/styles/mixins";
import { toneColors, type Tone } from "@ui/styles/tone";

/* The phone Attendance screen, drawn to the v2 design: sizes in rem (px ÷ 16), colours from tokens. */

export const Root = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const card = css`
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

// ─── The day card ───

export const DayCard = styled(Box)`
  ${card}
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.625rem 0.625rem 0.75rem;
`;
export const DayHead = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding-left: 0.375rem;
  & > :first-child {
    flex: 1;
    min-width: 0;
    text-align: left;
    align-items: flex-start;
  }
`;
export const StepButton = styled(ButtonBase)`
  display: inline-flex;
  height: var(--m-tap);
  width: var(--m-tap);
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-pill);
  color: var(--foreground);
  &:disabled {
    color: var(--m-text-tertiary);
  }
`;

export const DayTitle = styled(Text)`
  display: block;
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 700;
  color: var(--foreground);
`;

export const DaySub = styled(Text)<{ $today: boolean }>`
  display: block;
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  font-weight: 600;
  color: ${({ $today }) => ($today ? "var(--primary-text)" : "var(--muted-foreground)")};
`;

export const Progress = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.625rem 0.25rem 0;
  border-top: 1px solid var(--border);
`;
export const ProgressHead = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Marked = styled(Text)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 700;
  color: var(--foreground);
`;

export const ToGo = styled(Text)<{ $done: boolean }>`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  font-weight: 600;
  color: ${({ $done }) => ($done ? "var(--success-subtle-foreground)" : "var(--warning-subtle-foreground)")};
`;

export const Bar = styled(Box)`
  display: flex;
  height: 0.375rem;
  gap: 0.125rem;
  overflow: hidden;
  border-radius: var(--m-radius-pill);
`;
const SEGMENT: Record<string, string> = {
  present: "var(--success)",
  absent: "var(--destructive)",
  leave: "var(--warning)",
  holiday: "color-mix(in oklab, var(--warning) 50%, transparent)",
  unmarked: "var(--muted)",
};

export const Segment = styled(Box).attrs<{ $share: number }>(({ $share }) => ({
  style: { "--share": String($share) } as React.CSSProperties,
}))<{ $kind: string; $share: number }>`
  flex: var(--share) 1 0;
  min-width: 0;
  background-color: ${({ $kind }) => SEGMENT[$kind]};
`;

/** Seven days in a row; the chosen one is filled. */
export const Week = styled(Box)`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.25rem;
`;

export const WeekDay = styled(ButtonBase)<{ $selected: boolean }>`
  display: flex;
  min-height: 3.25rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  border-radius: var(--m-radius-control);
  color: var(--muted-foreground);
  ${({ $selected }) =>
    $selected &&
    css`
      background-color: var(--primary);
      color: var(--primary-foreground);
    `}
`;

export const WeekName = styled(Text)`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: inherit;
`;

export const WeekNum = styled(Text)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 600;
  color: inherit;
  ${WeekDay}:not([aria-current]) & {
    color: var(--foreground);
  }
`;

// ─── Mark everyone left ───

export const BulkCard = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--m-radius-card);
  border: 1px solid ${toneColors.warning.border};
  background-color: ${toneColors.warning.subtle};
`;
export const BulkTitle = styled(Text)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 600;
  color: var(--warning-subtle-foreground);
`;

export const BulkButtons = styled(Box)`
  display: grid;
  /* Three across; on the narrowest phones they wrap rather than squeeze a label. */
  grid-template-columns: repeat(auto-fit, minmax(6.25rem, 1fr));
  gap: 0.5rem;
`;

export const TintButton = styled(ButtonBase)<{ $tone: Tone }>`
  display: inline-flex;
  min-height: var(--m-btn);
  align-items: center;
  justify-content: center;
  padding-inline: 0.5rem;
  border-radius: var(--m-radius-control);
  font-size: var(--m-text-body);
  line-height: 1.2;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
  background-color: ${({ $tone }) => ($tone === "neutral" ? "var(--card)" : toneColors[$tone].subtle)};
  color: ${({ $tone }) => ($tone === "neutral" ? "var(--foreground)" : toneColors[$tone].onSubtle)};
  ${({ $tone }) => $tone === "neutral" && css`border: 1px solid var(--border);`}
  &:disabled {
    opacity: 0.5;
  }
`;

// ─── Driver rows ───

export const List = styled(Box)`
  ${card}
  overflow: hidden;
`;

export const DriverRow = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.875rem 1rem;
  & + & {
    border-top: 1px solid var(--border);
  }
`;

export const DriverHead = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const Avatar = styled(Box)<{ $tone: Tone }>`
  display: inline-flex;
  height: 2.5rem;
  width: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-pill);
  font-size: var(--m-text-small);
  font-weight: 700;
  background-color: ${({ $tone }) => toneColors[$tone].subtle};
  color: ${({ $tone }) => toneColors[$tone].onSubtle};
`;
export const DriverText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

/** "Paid per trip" and "Not marked", one under the other when both show. */
export const DriverBadges = styled(Box)`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
`;

export const DriverName = styled(Text)`
  display: block;
  overflow-wrap: break-word;
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 600;
  color: var(--foreground);
`;

export const DriverNote = styled(Text)`
  display: block;
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: var(--muted-foreground);
`;

export const Controls = styled(Box)`
  display: flex;
  gap: 0.5rem;
  ${media.smallPhone} {
    gap: 0.375rem;
  }
`;
/** Full day | A | B | C: one bordered group, a cell green once it is on. */
export const ShiftGroup = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  border-radius: var(--m-radius-control);
  border: 1px solid var(--border);
`;
export const ShiftCell = styled(ButtonBase)<{ $on: boolean; $wide?: boolean }>`
  display: inline-flex;
  min-height: var(--m-btn);
  min-width: 0;
  flex: ${({ $wide }) => ($wide ? "1.6 1 0" : "1 1 0")};
  align-items: center;
  justify-content: center;
  font-size: var(--m-text-body);
  font-weight: 600;
  color: var(--foreground);
  background-color: var(--card);
  & + & {
    border-left: 1px solid var(--border);
  }
  /* The narrowest phones: every shift stays 44px wide, "Full day" takes the rest. */
  ${media.smallPhone} {
    flex: ${({ $wide }) => ($wide ? "1 1 0" : "0 0 var(--m-tap)")};
    font-size: var(--m-text-small);
  }
  ${({ $on }) =>
    $on &&
    css`
      background-color: var(--success);
      color: var(--success-foreground);
      & + & {
        border-left-color: color-mix(in oklab, var(--success-foreground) 30%, transparent);
      }
    `}
  &:disabled {
    cursor: default;
  }
`;

/** One wide button in place of the group: "Absent · undo", or "Present" for a per-trip driver. */
export const WideButton = styled(ButtonBase)<{ $tone: Tone | "plain" | "on" }>`
  display: inline-flex;
  min-height: var(--m-btn);
  min-width: 0;
  flex: 1;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-control);
  font-size: var(--m-text-body);
  font-weight: 600;
  ${({ $tone }) =>
    $tone === "plain"
      ? css`
          border: 1px solid var(--border);
          background-color: var(--card);
          color: var(--foreground);
        `
      : $tone === "on"
        ? css`
            background-color: var(--success);
            color: var(--success-foreground);
          `
        : css`
            background-color: ${toneColors[$tone].subtle};
            color: ${toneColors[$tone].onSubtle};
          `}
`;

export const OffButton = styled(ButtonBase)`
  display: inline-flex;
  min-height: var(--m-btn);
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
  padding-inline: 0.75rem;
  ${media.smallPhone} {
    padding-inline: 0.5rem;
  }
  border-radius: var(--m-radius-control);
  border: 1px solid var(--border);
  background-color: var(--card);
  font-size: var(--m-text-body);
  font-weight: 600;
  color: var(--foreground);
  &[aria-expanded="true"] {
    border-color: var(--primary);
  }
`;
// ─── Month ───

const DAY_FILL: Record<string, string> = {
  full: "var(--success)",
  part: "color-mix(in oklab, var(--success) 45%, var(--card))",
  absent: "var(--destructive)",
  leave: "var(--warning)",
  holiday: "color-mix(in oklab, var(--warning) 45%, var(--card))",
  unmarked: "var(--muted)",
  future: "transparent",
};

export const MonthCard = styled(Box)`
  ${card}
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
`;

export const MonthHead = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const RoundButton = styled(ButtonBase)`
  display: inline-flex;
  height: var(--m-tap);
  width: var(--m-tap);
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-pill);
  background-color: var(--muted);
  color: var(--foreground);
  &:disabled {
    color: var(--m-text-tertiary);
  }
`;

export const MonthTitle = styled(Text)`
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 700;
  color: var(--foreground);
`;

export const MonthLegend = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.75rem;
  row-gap: 0.25rem;
  padding-inline: 0.25rem;
`;

export const DayKey = styled(Text)<{ $kind: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.3125rem;
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  font-weight: 500;
  color: var(--muted-foreground);
  &::before {
    content: "";
  }
  &::before {
    height: 0.625rem;
    width: 0.625rem;
    border-radius: 0.1875rem;
    background-color: ${({ $kind }) => DAY_FILL[$kind]};
  }
`;

export const MonthList = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const DriverMonth = styled(Box)`
  ${card}
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.875rem 1rem 1rem;
`;

export const DriverMonthHead = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const ExpandButton = styled(ButtonBase)`
  display: flex;
  min-height: var(--m-tap);
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  text-align: left;
`;

export const Strip = styled(Box)`
  display: grid;
  grid-template-columns: repeat(16, minmax(0, 1fr));
  gap: 0.1875rem;
`;

export const StripDay = styled(Box)<{ $kind: string }>`
  height: 0.625rem;
  border-radius: 0.1875rem;
  background-color: ${({ $kind }) => DAY_FILL[$kind]};
  ${({ $kind }) => $kind === "future" && css`box-shadow: inset 0 0 0 1px var(--border);`}
`;

export const Calendar = styled(Box)`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.375rem;
`;

export const WeekdayHead = styled(Text)`
  text-align: center;
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const CalendarDay = styled(ButtonBase)<{ $kind: string; $today: boolean }>`
  display: inline-flex;
  aspect-ratio: 1;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-control);
  font-size: var(--m-text-body);
  font-weight: 700;
  background-color: ${({ $kind }) => DAY_FILL[$kind]};
  color: ${({ $kind }) =>
    $kind === "full" || $kind === "absent"
      ? "var(--success-foreground)"
      : $kind === "leave"
        ? "var(--warning-foreground)"
        : "var(--foreground)"};
  ${({ $kind }) => $kind === "future" && css`color: var(--m-text-tertiary); box-shadow: inset 0 0 0 1px var(--border);`}
  ${({ $today }) => $today && css`outline: 2px solid var(--primary); outline-offset: 1px;`}
  &:disabled {
    cursor: default;
  }
`;

export const PhoneExport = styled(ButtonBase)`
  ${tapArea}
  display: inline-flex;
  align-self: flex-start;
  height: var(--m-btn-sm);
  align-items: center;
  gap: 0.375rem;
  padding-inline: 0.875rem;
  border-radius: var(--m-radius-pill);
  background-color: ${toneColors.primary.subtle};
  color: var(--primary-text);
  font-size: var(--m-text-body);
  font-weight: 600;
  &:disabled {
    opacity: 0.5;
  }
`;

// ─── Loading placeholders, in the shape of the parts above ───

/** A placeholder name and note beside the avatar. */
export const SkeletonLines = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.375rem;
`;

/** A placeholder day in the week strip: its name over its number. */
export const SkeletonWeekDay = styled(Box)`
  display: flex;
  min-height: 3.25rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
`;

/** A placeholder arrow, the size of the day card's step buttons. */
export const SkeletonStep = styled(Box)`
  display: inline-flex;
  height: var(--m-tap);
  width: var(--m-tap);
  align-items: center;
  justify-content: center;
`;
