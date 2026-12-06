"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading as UiHeading, Paragraph, Text } from "@ui/components/text";

type StepState = "done" | "now" | "todo";

export const Body = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
`;

export const HeadRow = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

export const Heading = styled(UiHeading)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.375rem;
  margin-top: -0.25rem;
  font-size: 1.375rem;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.02rem;
  overflow-wrap: anywhere;
`;

export const Sub = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;

export const Steps = styled(Box)`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.375rem;
  margin-top: 0.25rem;
`;

export const Step = styled(Box)<{ $state: StepState }>`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.25rem;
  color: var(--muted-foreground);
  ${(p) =>
    p.$state !== "todo" &&
    css`
      color: var(--foreground);
    `}
`;

export const StepDot = styled(Text)<{ $state: StepState }>`
  display: block;
  height: 0.25rem;
  border-radius: 0.125rem;
  background-color: var(--muted);
  ${(p) =>
    p.$state === "done" &&
    css`
      background-color: var(--primary);
    `}
  ${(p) =>
    p.$state === "now" &&
    css`
      background-color: var(--warning);
    `}
`;

export const StepLabel = styled(Text)`
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.3;
`;

export const StepSub = styled(Text)`
  font-size: 0.6875rem;
  line-height: 1.3;
  color: var(--muted-foreground);
`;

export const Section = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.75rem 0.875rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
`;

export const SectionTitle = styled(Paragraph)`
  font-size: 0.9375rem;
  font-weight: 600;
`;

export const Person = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const Lead = styled(Text)`
  display: flex;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  background-color: var(--muted);
  color: var(--muted-foreground);
`;

export const PersonText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const PersonName = styled(Paragraph)<{ $muted?: boolean }>`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
  ${(p) =>
    p.$muted &&
    css`
      font-weight: 500;
      color: var(--warning-subtle-foreground);
    `}
`;

export const PersonSub = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

export const VehicleRow = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.625rem;
`;

export const MoneyRow = styled(Box)<{ $total?: boolean }>`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
  ${(p) =>
    p.$total &&
    css`
      padding-top: 0.5rem;
      border-top: 1px solid var(--border);
      font-weight: 600;
      color: var(--foreground);
    `}
`;

export const MoneyFigure = styled(Text)<{ $big?: boolean; $loss?: boolean }>`
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--success-subtle-foreground);
  ${(p) =>
    p.$loss &&
    css`
      color: var(--destructive-subtle-foreground);
    `}
  ${(p) =>
    p.$big &&
    css`
      font-size: 1.5rem;
      letter-spacing: -0.02rem;
      color: var(--foreground);
    `}
`;

export const Note = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

export const CancelLink = styled(ButtonBase)`
  align-self: flex-start;
  min-height: 2.75rem;
  padding: 0 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--destructive-subtle-foreground);
`;
