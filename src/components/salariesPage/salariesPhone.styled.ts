"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Input } from "@ui/components/input";
import { Paragraph, Text } from "@ui/components/text";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

/** The month with an arrow either side, in a card of its own. */
export const MonthCard = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-control);
  background-color: var(--card);
`;

export const Arrow = styled(ButtonBase)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: var(--m-radius-control);
  color: var(--foreground);
  &:disabled {
    color: var(--muted-foreground);
    opacity: 0.5;
  }
`;

export const MonthButton = styled(ButtonBase)`
  min-height: 2.75rem;
  padding-inline: 0.75rem;
  border-radius: var(--m-radius-control);
  font-size: 1rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const Summary = styled(Box)`
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-control);
  background-color: var(--card);
`;

export const SummaryLabel = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

export const SummaryFigure = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 1.75rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
`;

export const Parts = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.875rem;
  padding-top: 0.875rem;
  border-top: 1px solid var(--border);
`;

export const Part = styled(Box)`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.875rem;
`;

export const PartLabel = styled(Text)`
  color: var(--muted-foreground);
`;

export const PartValue = styled(Text)`
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

export const Note = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;

export const ErrorNote = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--destructive);
`;

export const Search = styled(Input)`
  width: 100%;
`;

export const Missing = styled(Text)`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--primary);
  white-space: nowrap;
`;
