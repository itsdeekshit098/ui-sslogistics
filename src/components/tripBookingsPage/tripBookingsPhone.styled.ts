"use client";

import styled, { css } from "styled-components";
import { Anchor } from "@ui/components/anchor";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Paragraph, Text } from "@ui/components/text";
import { toneColors, type Tone } from "@ui/styles/tone";

/* The phone Trips screen, drawn to the v2 design: sizes in rem (px ÷ 16), colours from tokens. */

export const Root = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Tools = styled(Box)`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  & > [data-ui="phone-search"] {
    min-width: 0;
    flex: 1;
  }
`;

export const AttentionCard = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem 0.75rem 1rem;
  border-radius: var(--m-radius-card);
  background-color: var(--warning-subtle);
  color: var(--warning-subtle-foreground);
`;

export const AttentionText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const AttentionTitle = styled(Paragraph)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 600;
`;

export const AttentionSub = styled(Paragraph)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
`;

export const ShowButton = styled(ButtonBase)`
  flex-shrink: 0;
  height: var(--m-btn-sm);
  padding: 0 1rem;
  border-radius: var(--m-radius-pill);
  background-color: var(--card);
  color: var(--foreground);
  font-size: var(--m-text-secondary);
  font-weight: 600;
`;

export const RecordCard = styled(ButtonBase)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px dashed var(--border);
  border-radius: var(--m-radius-card);
  text-align: left;
  color: var(--foreground);
`;

export const RecordText = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
`;

export const RecordTitle = styled(Text)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 600;
`;

export const RecordSub = styled(Text)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const Chevron = styled(Text)`
  display: inline-flex;
  color: var(--m-text-tertiary);
`;

export const List = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const GroupLabel = styled(Paragraph)`
  padding: 0.25rem 0.25rem 0;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const Card = styled(Box)<{ $quiet?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.875rem;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
  ${(p) =>
    p.$quiet &&
    css`
      opacity: 0.85;
    `}
`;

/** The whole top of the card opens the trip; the call button sits over its corner. */
export const CardMain = styled(ButtonBase)<{ $call?: boolean }>`
  display: flex;
  width: 100%;
  align-items: flex-start;
  gap: 0.75rem;
  padding-right: ${(p) => (p.$call ? "3.25rem" : "0")};
  text-align: left;
  color: var(--foreground);
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
    border-radius: var(--m-radius-icon);
  }
`;

export const Head = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.0625rem;
`;

export const Status = styled(Text)<{ $tone: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: var(--m-text-small);
  line-height: var(--m-leading-small);
  font-weight: 600;
  color: ${(p) => toneColors[p.$tone].onSubtle};
  &::before {
    content: "";
    width: 0.375rem;
    height: 0.375rem;
    border-radius: 50%;
    background-color: currentColor;
  }
`;

export const Route = styled(Paragraph)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 700;
  overflow-wrap: break-word;
`;

export const Arrow = styled(Text)`
  margin: 0 0.25rem;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const Customer = styled(Paragraph)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
  overflow-wrap: break-word;
`;

export const CallButton = styled(Anchor)`
  position: absolute;
  top: 0.875rem;
  right: 0.875rem;
  display: inline-flex;
  width: var(--m-tap);
  height: var(--m-tap);
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--success-subtle);
  color: var(--success-subtle-foreground);
`;

export const Facts = styled(Box)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
`;

export const Fact = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
`;

export const FactLabel = styled(Text)`
  font-size: var(--m-text-label);
  line-height: var(--m-leading-label);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted-foreground);
`;

export const FactValue = styled(Text)<{ $warn?: boolean }>`
  margin-top: 0.25rem;
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 600;
  overflow-wrap: break-word;
  ${(p) =>
    p.$warn &&
    css`
      color: var(--warning-subtle-foreground);
    `}
`;

export const FactSub = styled(Text)`
  font-size: var(--m-text-small);
  line-height: var(--m-leading-small);
  color: var(--muted-foreground);
`;

export const MoneyBox = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--m-radius-icon);
  background-color: var(--m-tile-soft);
  font-variant-numeric: tabular-nums;
`;

export const MoneyLine = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.125rem 0.5rem;
`;

export const Amount = styled(Text)<{ $tone?: "success" | "danger" }>`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 700;
  white-space: nowrap;
  ${(p) =>
    p.$tone &&
    css`
      color: ${p.$tone === "success" ? "var(--success-subtle-foreground)" : "var(--destructive-subtle-foreground)"};
    `}
`;

export const AmountWord = styled(Text)`
  margin-left: 0.25rem;
  font-size: var(--m-text-small);
  font-weight: 400;
  color: var(--muted-foreground);
`;

export const MoneySub = styled(Text)`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: var(--muted-foreground);
`;

export const PaidInFull = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: var(--m-text-body);
  font-weight: 600;
  color: var(--success-subtle-foreground);
`;

export const Bar = styled(Text)`
  position: relative;
  display: block;
  height: 0.25rem;
  overflow: hidden;
  border-radius: 0.125rem;
  background-color: var(--border);
`;

/** The share already paid (advance against the price). */
export const BarFill = styled(Text).attrs<{ $paid: number }>((p) => ({
  style: { "--paid": `${Math.round(p.$paid * 100)}%` } as React.CSSProperties,
}))<{ $paid: number }>`
  position: absolute;
  inset-block: 0;
  left: 0;
  display: block;
  width: var(--paid);
  border-radius: 0.125rem;
  background-color: var(--success);
`;

export const ActionButton = styled(ButtonBase)<{ $tone: "primary" | "warning" }>`
  width: 100%;
  height: var(--m-btn);
  border-radius: var(--m-radius-pill);
  font-size: var(--m-text-body);
  font-weight: 600;
  ${(p) =>
    p.$tone === "primary"
      ? css`
          background-color: var(--primary);
          color: var(--primary-foreground);
        `
      : css`
          background-color: var(--warning-subtle);
          color: var(--warning-subtle-foreground);
        `}
`;

export const SkeletonCard = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.875rem;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

export const SkeletonRow = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

export const SkeletonLines = styled(Box)`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.375rem;
`;
