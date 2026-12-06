"use client";

// The parts of a record's page on a phone (a loan, a funding): heading,
// summary panels, two-column facts, and list rows with the amount on the right.

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Button } from "@ui/components/button";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

/** The record's heading: plate and status, the lender, then who the loan is in the name of. */
export const Head = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.125rem 0.125rem 0;
`;

export const HeadRow = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
`;

export const Name = styled(Heading)`
  font-size: 1.375rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.25;
  overflow-wrap: anywhere;
`;

export const Sub = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const Panel = styled(Box)`
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  padding: 0.875rem 1rem;
`;

export const Label = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

/** The panel's one big number; `$alert` reds it (interest that is due now). */
export const Figure = styled(Paragraph)<{ $alert?: boolean }>`
  margin-top: 0.125rem;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
  ${(p) => (p.$alert ? "color: var(--destructive-subtle-foreground);" : "")}
`;

/** Summary tiles in two columns (the phone stat-card rule lays them out). */
export const Tiles = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
`;

export const Track = styled(Box)`
  margin-top: 0.625rem;
  height: 0.375rem;
  overflow: hidden;
  border-radius: 0.1875rem;
  background-color: var(--muted);
`;

export const Fill = styled(Box).attrs<{ $width: string }>((p) => ({ style: { "--width": p.$width } }))<{ $width: string }>`
  width: var(--width);
  height: 100%;
  border-radius: 0.1875rem;
  background-color: var(--primary);
`;

export const Hint = styled(Paragraph)`
  margin-top: 0.375rem;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;

export const NoteSpace = styled(Box)`
  margin-top: 0.75rem;
`;

/** Two columns of label over value. */
export const Facts = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 1rem;
`;

export const FactLabel = styled(Paragraph)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const FactValue = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.9375rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
`;

/** One installment or payment: number, date and line on the left; amount over badge on the right. */
export const Row = styled(Box)<{ $struck?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  ${(p) => (p.$struck ? "opacity: 0.6;" : "")}
`;

export const No = styled(Text)`
  flex: none;
  width: 1.75rem;
  padding-top: 0.125rem;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
`;

export const Main = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.1875rem;
`;

export const Title = styled(Paragraph)<{ $struck?: boolean }>`
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.3;
  overflow-wrap: anywhere;
  ${(p) => (p.$struck ? "text-decoration-line: line-through;" : "")}
`;

export const Line = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const Side = styled(Box)`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3125rem;
  text-align: right;
`;

/** The amount on the right of a row; `$positive` greens money coming in. */
export const Amount = styled(Text)<{ $struck?: boolean; $positive?: boolean }>`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  ${(p) => (p.$struck ? "text-decoration-line: line-through;" : "")}
  ${(p) => (p.$positive ? "color: var(--success-subtle-foreground);" : "")}
`;

export const TabBody = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: -0.25rem;
`;

export const ShowPaid = styled(Button)`
  align-self: center;
`;

export const ErrorText = styled(Paragraph)`
  font-size: 0.875rem;
  color: var(--destructive);
`;

export type LeadTone = "bad" | "warn" | "ok" | "neutral" | "done";

const leadTone: Record<LeadTone, ReturnType<typeof css>> = {
  bad: css`
    background-color: var(--destructive-subtle);
    color: var(--destructive-subtle-foreground);
  `,
  warn: css`
    background-color: var(--warning-subtle);
    color: var(--warning-subtle-foreground);
  `,
  ok: css`
    background-color: var(--success-subtle);
    color: var(--success-subtle-foreground);
  `,
  neutral: css`
    background-color: color-mix(in oklab, var(--primary) 10%, var(--card));
    color: var(--primary);
  `,
  done: css`
    background-color: var(--muted);
    color: var(--muted-foreground);
  `,
};

/** The square icon at the start of a row, tinted by what the row needs. */
export const Lead = styled(Box)<{ $tone: LeadTone }>`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--m-radius-control);
  ${(p) => leadTone[p.$tone]}
`;

/** Two buttons sharing a panel's width ("Add bill", "Record payment"). */
export const ButtonRow = styled(Box)`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.875rem;
  & > * {
    flex: 1;
  }
`;
