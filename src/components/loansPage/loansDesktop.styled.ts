"use client";

import Link from "next/link";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { List, ListItem } from "@ui/components/list";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { onHover } from "@ui/styles/mixins";
import { color, desktop } from "@ui/tokens/tokens";

export const TabsRow = styled(Box)`
  margin-top: -0.5rem;
`;

export const Quiet = styled(Text)`
  color: ${color.mutedForeground};
`;

export const Strong = styled(Text)`
  font-weight: 600;
  white-space: nowrap;
`;

export const Explain = styled(Paragraph)`
  margin: 0;
  color: ${color.mutedForeground};
`;

// ─── What is late ───

export const LateCard = styled(Box)`
  overflow: clip;
  border: 1px solid color-mix(in srgb, ${color.destructive} 40%, transparent);
  border-radius: ${desktop.radiusCard};
  background-color: ${color.card};
`;

export const LateHead = styled(Heading)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin: 0;
  padding: 0.875rem 1.25rem;
  background-color: ${color.destructiveSubtle};
  color: ${color.destructiveSubtleForeground};
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
`;

export const LateRow = styled(ListItem)`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid color-mix(in srgb, ${color.destructive} 15%, transparent);
  & > :first-child {
    flex: 1;
    min-width: 0;
  }
`;

export const LateAmount = styled(Text)`
  min-width: 6rem;
  text-align: right;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const PlainList = styled(List)`
  margin: 0;
  padding: 0;
  list-style: none;
`;

/** The full-width row under a list that opens the rest of it. */
export const MoreRow = styled(ButtonBase)`
  display: flex;
  width: 100%;
  min-height: 3rem;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
  color: ${color.mutedForeground};
  font-weight: 600;
  text-align: left;
  ${onHover(css`
    background-color: ${desktop.raised};
  `)}
  & > svg {
    transition: transform 150ms;
  }
  &[aria-expanded="true"] > svg {
    transform: rotate(180deg);
  }
`;

// ─── How much of a loan is paid ───

export const Progress = styled(Box)`
  display: flex;
  min-width: 7rem;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Track = styled(Box)`
  height: 0.375rem;
  overflow: hidden;
  border-radius: 3px;
  background-color: ${desktop.neutral};
`;

export const Fill = styled(Text).attrs<{ $percent: number }>((p) => ({ style: { "--done": `${p.$percent}%` } }))<{ $percent: number }>`
  display: block;
  width: var(--done);
  height: 100%;
  border-radius: 3px;
  background-color: ${color.primary};
`;

// ─── EMI dates ───

export const CalendarLayout = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20.625rem;
  align-items: start;
  gap: 1.25rem;
  padding: 1.25rem;
  /* Seven days beside the lists are too narrow for a lender's name below this. */
  @media (width < 90rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MonthBox = styled(Box)`
  overflow: hidden;
  border: 1px solid ${desktop.lineSoft};
  border-radius: ${desktop.radiusBox};
`;

export const MonthBar = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-bottom: 1px solid ${desktop.lineSoft};
`;

export const MonthSlot = styled(Box)`
  width: 11rem;
`;

export const MonthDue = styled(Text)`
  margin-left: auto;
  text-align: right;
  color: ${color.mutedForeground};
`;

export const Week = styled(Box)`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
`;

export const WeekDay = styled(Text)`
  padding: 0.5rem;
  border-bottom: 1px solid ${desktop.lineSoft};
  color: ${color.mutedForeground};
  font-size: 0.8125rem;
  font-weight: 600;
`;

export const Day = styled(Box)<{ $blank?: boolean }>`
  min-height: 5.5rem;
  padding: 0.375rem;
  border-bottom: 1px solid ${desktop.lineSoft};
  ${(p) => p.$blank && `background-color: ${desktop.foot};`}
  &:not(:nth-child(7n)) {
    border-right: 1px solid ${desktop.lineSoft};
  }
  &:nth-last-child(-n + 7) {
    border-bottom: 0;
  }
`;

export const DayNumber = styled(Text)<{ $today?: boolean }>`
  display: inline-flex;
  min-width: 1.625rem;
  height: 1.625rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.8125rem;
  color: ${color.mutedForeground};
  font-weight: 600;
  ${(p) => p.$today && `background-color: ${color.primary}; color: ${color.primaryForeground};`}
`;

export const EmiChip = styled(Link)<{ $late: boolean }>`
  display: flex;
  flex-direction: column;
  margin-top: 0.375rem;
  padding: 0.375rem;
  border-radius: ${desktop.radiusControl};
  background-color: ${(p) => (p.$late ? color.destructiveSubtle : desktop.selected)};
  color: ${(p) => (p.$late ? color.destructiveSubtleForeground : desktop.selectedForeground)};
  font-size: 0.8125rem;
  line-height: 1.125rem;
  font-weight: 600;
  overflow-wrap: anywhere;
  @media (width < 72rem) {
    padding: 0.375rem 0.25rem;
    font-size: 0.75rem;
  }
  &:hover {
    text-decoration: underline;
  }
`;

export const Side = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1.25rem;
  @media (width < 90rem) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    & > :not(section) {
      grid-column: 1 / -1;
    }
  }
`;

export const SideHead = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.25rem;
`;

export const SideTitle = styled(Heading)`
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
`;

export const SideRow = styled(ListItem)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-top: 1px solid ${desktop.lineSoft};
  & > :first-child {
    flex: 1;
    min-width: 0;
  }
`;

export const LateTotal = styled(Text)`
  color: ${color.destructiveSubtleForeground};
  font-weight: 600;
`;

/** A filter that takes the pop-up's whole width. */
export const WholeRow = styled(Box)`
  grid-column: 1 / -1;
`;
