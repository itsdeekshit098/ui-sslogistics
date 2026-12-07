"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { List, ListItem } from "@ui/components/list";
import { Paragraph, Text } from "@ui/components/text";
import type { DayMark } from "./emiCalendarPhone.utils";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Card = styled(Box)`
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const MonthBar = styled(Box)`
  display: flex;
  align-items: center;
  padding: 0.25rem;
`;

export const MonthName = styled(Paragraph)`
  flex: 1;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
`;

export const Arrow = styled(ButtonBase)`
  display: flex;
  width: 2.75rem;
  height: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-control);
  color: var(--muted-foreground);
  &:active {
    background-color: var(--muted);
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.125rem;
  padding: 0.25rem 0.5rem 0.625rem;
`;

export const Weekday = styled(Text)`
  display: flex;
  height: 1.5rem;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

const cell = css`
  display: flex;
  height: 2.75rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.1875rem;
  border-radius: var(--m-radius-control);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
`;

export const Blank = styled(Box)`
  ${cell}
`;

export const Day = styled(Box)<{ $today: boolean }>`
  ${cell}
  ${(p) =>
    p.$today &&
    css`
      background-color: color-mix(in oklab, var(--primary) 12%, var(--card));
      color: var(--primary);
      font-weight: 600;
    `}
`;

/** A date with EMIs: tapping it narrows the list below to that day. */
export const DayButton = styled(ButtonBase)<{ $today: boolean; $selected: boolean }>`
  ${cell}
  font-weight: 600;
  color: var(--foreground);
  ${(p) =>
    p.$today &&
    css`
      background-color: color-mix(in oklab, var(--primary) 12%, var(--card));
      color: var(--primary);
    `}
  ${(p) =>
    p.$selected &&
    css`
      box-shadow: inset 0 0 0 2px var(--primary);
    `}
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

const markColor: Record<Exclude<DayMark, null>, string> = {
  overdue: "var(--destructive)",
  soon: "var(--warning)",
  due: "var(--muted-foreground)",
};

export const Dot = styled(Box)<{ $mark: DayMark }>`
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background-color: ${(p) => (p.$mark ? markColor[p.$mark] : "transparent")};
`;

export const ListHead = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem 0.875rem 0.25rem;
`;

export const ListTitle = styled(Paragraph)`
  font-size: 0.9375rem;
  font-weight: 600;
`;

export const Total = styled(Text)`
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const Rows = styled(List)`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled(ListItem)`
  & + & {
    border-top: 1px solid var(--border);
  }
`;

export const RowButton = styled(ButtonBase)`
  display: flex;
  width: 100%;
  min-height: 3.75rem;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  text-align: left;
  color: var(--foreground);
  -webkit-tap-highlight-color: transparent;
  &:active {
    background-color: var(--muted);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

export const Empty = styled(Paragraph)`
  padding: 0.75rem 0.875rem 1rem;
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;

export const ShowAll = styled(ButtonBase)`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--primary);
  min-height: 2.75rem;
`;
