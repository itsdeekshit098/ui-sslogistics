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

export const Head = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const HeadRow = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const Heading = styled(UiHeading)`
  font-size: var(--m-text-title);
  line-height: var(--m-leading-title);
  font-weight: 700;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
`;

export const Sub = styled(Text)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  color: var(--muted-foreground);
`;

export const Panel = styled(Box)<{ $flush?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  ${(p) =>
    p.$flush &&
    css`
      gap: 0;
      padding: 0;
      overflow: hidden;
    `}
`;

export const PanelTitle = styled(Paragraph)`
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 600;
`;

export const Steps = styled(Box)`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
`;

export const Step = styled(Box)<{ $state: StepState; $first: boolean; $doneBefore: boolean }>`
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  text-align: center;
  /* The line to the step before. */
  ${(p) =>
    !p.$first &&
    css`
      &::before {
        content: "";
        position: absolute;
        top: 0.6875rem;
        right: calc(50% + 0.75rem);
        left: calc(-50% + 0.75rem);
        height: 2px;
        background-color: ${p.$doneBefore ? "var(--success)" : "var(--border)"};
      }
    `}
`;

export const StepDot = styled(Text)<{ $state: StepState }>`
  display: inline-flex;
  width: 1.5rem;
  height: 1.5rem;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--m-text-tertiary);
  border-radius: 50%;
  background-color: var(--card);
  color: var(--success-foreground);
  ${(p) =>
    p.$state === "done" &&
    css`
      border-color: var(--success);
      background-color: var(--success);
    `}
  ${(p) =>
    p.$state === "now" &&
    css`
      border-color: var(--primary);
      box-shadow: inset 0 0 0 4px var(--primary);
    `}
`;

export const StepLabel = styled(Text)`
  font-size: var(--m-text-small);
  line-height: var(--m-leading-small);
  font-weight: 600;
`;

export const StepSub = styled(Text)`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: var(--muted-foreground);
`;

export const MoneyRow = styled(Box)<{ $total?: boolean }>`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
  & > :last-child {
    font-weight: 600;
    color: var(--foreground);
  }
  ${(p) =>
    p.$total &&
    css`
      padding-top: 0.75rem;
      border-top: 1px solid var(--border);
      font-size: var(--m-text-row);
      & > :last-child {
        font-size: var(--m-text-section);
        font-weight: 700;
      }
    `}
`;

export const Figure = styled(Text)<{ $tone?: "success" | "danger" }>`
  ${(p) =>
    p.$tone &&
    css`
      && {
        color: ${p.$tone === "success" ? "var(--success-subtle-foreground)" : "var(--destructive-subtle-foreground)"};
      }
    `}
`;

export const Note = styled(Paragraph)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const CancelLink = styled(ButtonBase)`
  align-self: center;
  min-height: var(--m-tap);
  padding: 0 1rem;
  font-size: var(--m-text-body);
  font-weight: 600;
  color: var(--destructive-subtle-foreground);
`;
