"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { List, ListItem } from "@ui/components/list";
import { Paragraph, Text } from "@ui/components/text";
import type { MileageTone } from "./dieselPhoneList.utils";

export const Group = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const DayLabel = styled(Paragraph)`
  padding: 0 0.25rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const Rows = styled(List)`
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const Row = styled(ListItem)`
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

export const Main = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.3125rem;
`;

export const Top = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
`;

export const Sub = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const Warning = styled(Paragraph)`
  display: flex;
  align-items: flex-start;
  gap: 0.3125rem;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--destructive-subtle-foreground);
  svg {
    flex-shrink: 0;
    margin-top: 0.0625rem;
  }
`;

export const Right = styled(Box)`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3125rem;
  text-align: right;
`;

export const Amount = styled(Text)`
  font-size: 0.9375rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

export const Mileage = styled(Text)<{ $tone: MileageTone }>`
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--muted-foreground);
  ${(p) =>
    p.$tone === "low" &&
    css`
      font-weight: 600;
      color: var(--destructive-subtle-foreground);
    `}
  ${(p) =>
    p.$tone === "open" &&
    css`
      font-weight: 500;
      color: var(--warning-subtle-foreground);
    `}
`;

export const Detail = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
`;

export const SheetHead = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
`;

export const Hint = styled(ButtonBase)`
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
`;

export const SheetTitle = styled(Paragraph)`
  margin-top: -0.25rem;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02rem;
  font-variant-numeric: tabular-nums;
`;

export const DetailGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem 1rem;
  padding: 0.875rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
`;

export const DetailLabel = styled(Text)`
  display: block;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const DetailValue = styled(Text)`
  display: block;
  margin-top: 0.125rem;
  font-size: 0.875rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
`;

export const Note = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.875rem;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

export const SkeletonRow = styled(Box)`
  display: flex;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  & + & {
    border-top: 1px solid var(--border);
  }
`;

/** Words for a screen reader only ("· low" after a red km/L badge, which says it only by colour). */
export const SpokenOnly = styled(Text)`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
