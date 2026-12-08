"use client";

import styled, { css } from "styled-components";
import { Anchor } from "@ui/components/anchor";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Paragraph, Text } from "@ui/components/text";

export const Root = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

/** Tabs (and the refresh line) stay under the top bar while the list scrolls. */
export const StickyTop = styled(Box)`
  position: sticky;
  top: calc(-1 * var(--m-gutter));
  z-index: 5;
  margin: calc(-1 * var(--m-gutter)) calc(-1 * var(--m-gutter)) 0;
  background-color: var(--card);
  border-bottom: 1px solid var(--border);
  [role="tablist"] {
    border-bottom: 0;
  }
`;

export const Tools = styled(Box)`
  display: flex;
  gap: 0.5rem;
  & > :first-child {
    min-width: 0;
    flex: 1;
  }
`;

export const AttentionCard = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  border: 1px solid color-mix(in oklab, var(--warning) 45%, transparent);
  border-radius: var(--m-radius-card);
  background-color: var(--warning-subtle);
`;

export const AttentionIcon = styled(Text)`
  display: flex;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  background-color: color-mix(in oklab, var(--warning) 22%, var(--card));
  color: var(--warning-subtle-foreground);
`;

export const AttentionText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const AttentionTitle = styled(Paragraph)`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const AttentionSub = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--warning-subtle-foreground);
`;

export const List = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

export const DayLabel = styled(Paragraph)`
  padding: 0.25rem 0.25rem 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const Card = styled(Box)`
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const CardMain = styled(ButtonBase)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.875rem 0.875rem 0.75rem;
  border-radius: var(--m-radius-card);
  text-align: left;
  color: var(--foreground);
  -webkit-tap-highlight-color: transparent;
  &:active {
    background-color: color-mix(in oklab, var(--muted) 60%, transparent);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

export const CardTop = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Sub = styled(Text)`
  min-width: 0;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;

export const Route = styled(Paragraph)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.375rem;
  font-size: 1.0625rem;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.0125rem;
  overflow-wrap: anywhere;
`;

export const RouteArrow = styled.svg`
  flex-shrink: 0;
  color: var(--muted-foreground);
`;

export const Customer = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--foreground);
  opacity: 0.85;
  overflow-wrap: anywhere;
`;

export const Chips = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  padding-top: 0.125rem;
`;

export const Chip = styled(Text)<{ $warn?: boolean }>`
  display: inline-flex;
  min-height: 1.625rem;
  align-items: center;
  gap: 0.3125rem;
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  background-color: var(--muted);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--foreground);
  overflow-wrap: anywhere;

  ${(p) =>
    p.$warn &&
    css`
      background-color: var(--warning-subtle);
      font-weight: 600;
      color: var(--warning-subtle-foreground);
    `}
`;

export const Money = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin-top: 0.25rem;
`;

export const DueBar = styled(Text)`
  position: relative;
  display: block;
  height: 0.375rem;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  border-radius: 0.1875rem;
  background-color: var(--muted);
`;

/** The share already paid (advance against the quote). */
export const DueFill = styled(Text).attrs<{ $paid: number }>((p) => ({
  style: { "--paid": `${Math.round(p.$paid * 100)}%` } as React.CSSProperties,
}))<{ $paid: number }>`
  position: absolute;
  inset-block: 0;
  left: 0;
  display: block;
  width: var(--paid);
  border-radius: 0.1875rem;
  background-color: var(--primary);
`;

export const DueText = styled(Text)`
  flex-shrink: 0;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
`;

export const DueAmount = styled(Text)`
  font-weight: 600;
  color: var(--foreground);
`;

export const Profit = styled(Text)<{ $loss: boolean }>`
  flex-shrink: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--success-subtle-foreground);
  ${(p) =>
    p.$loss &&
    css`
      color: var(--destructive-subtle-foreground);
    `}
`;

export const Actions = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.875rem 0.875rem;
`;

export const SkeletonCard = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.875rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const SkeletonRow = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

/** A "Call" button's link: icon and word side by side. */
export const CallLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  text-decoration: none;
`;
