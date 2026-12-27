"use client";

import styled, { css } from "styled-components";
import { AccordionItem } from "@ui/components/accordion";
import { Box } from "@ui/components/box";
import { DescriptionDetails, DescriptionList, DescriptionTerm, List, ListItem } from "@ui/components/list";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const Entries = styled(Box)<{ $busy: boolean }>`
  transition: opacity 150ms ease;
  ${(p) =>
    p.$busy &&
    css`
      opacity: 0.55;
      pointer-events: none;
    `}
`;

export const Day = styled(Heading)`
  margin: 0;
  padding: 0.5rem 1.25rem;
  background-color: ${desktop.tableHead};
  color: ${color.mutedForeground};
  font-size: 0.8125rem;
  line-height: 1.125rem;
  font-weight: 600;
`;

export const Entry = styled(AccordionItem)`
  border-top: 1px solid ${desktop.lineSoft};
  border-bottom: 0;
  & > summary {
    gap: 0.875rem;
    padding: 0.875rem 1.25rem;
  }
`;

export const Tile = styled(Box)`
  display: flex;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: ${desktop.radiusBox};
  background-color: ${desktop.tableHead};
  color: ${color.mutedForeground};
`;

export const What = styled(Text)`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  overflow-wrap: anywhere;
`;

export const When = styled(Text)`
  color: ${color.mutedForeground};
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

/** Lines the opened part up with the words above it. */
export const Opened = styled(Box)`
  padding: 0 0.5rem 0.25rem 3.125rem;
`;

export const Repeats = styled(List)`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Repeat = styled(ListItem)`
  padding: 0.75rem 0;
  &:not(:first-child) {
    border-top: 1px solid ${desktop.lineSoft};
  }
`;

export const RepeatTime = styled(Paragraph)`
  margin: 0 0 0.375rem;
  font-weight: 600;
`;

export const Details = styled(DescriptionList)`
  display: grid;
  grid-template-columns: minmax(7rem, 11rem) minmax(0, 1fr);
  gap: 0.375rem 1.5rem;
  margin: 0;
`;

export const Term = styled(DescriptionTerm)`
  color: ${color.mutedForeground};
  overflow-wrap: anywhere;
`;

export const Value = styled(DescriptionDetails)`
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const LoadingRow = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.875rem 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
  & > :nth-child(2) {
    flex: 1;
  }
`;

export const Lines = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;
