"use client";

import styled, { css, type RuleSet } from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";
import { ButtonBase } from "@ui/components/buttonBase";

export const Box2 = styled(Box)<{ $notCompact?: boolean }>`
  min-width: 0rem;
  ${(p) => (p.$notCompact) && css`
    :where(& > :not(:last-child)) {
      --tw-space-y-reverse: 0;
      margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
      margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
    }
  `}
`;

export const Row = styled(Box)<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  ${(p) => (!p.$compact) && css`
    justify-content: space-between;
  `}
  gap: 0.75rem;
  ${(p) => (p.$compact) && css`
    font-size: 0.6875rem;
  `}
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Text2 = styled(Text)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text3 = styled(Text)`
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text4 = styled(Text)`
  margin-left: 0.5rem;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--success-subtle-foreground);
`;

export const Row2 = styled(Box)<{ $compact?: boolean }>`
  display: flex;
  ${(p) => (p.$compact) && css`
    height: 0.375rem;
  `}
  ${(p) => (!p.$compact) && css`
    height: 0.75rem;
  `}
  min-width: 0rem;
  flex: 1;
  gap: 0.125rem;
  overflow: hidden;
  border-radius: calc(infinity * 1px);
`;

export const Text5 = styled(Text)`
  flex-shrink: 0;
  color: var(--muted-foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Row3 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 1.5rem;
  row-gap: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Text6 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text7 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text8 = styled(Text)`
  display: none;
  height: 1rem;
  width: 1px;
  background-color: var(--border);
  @media (width >= 80rem) {
    display: block;
  }
`;

export const Row5 = styled(ButtonBase)<{ $filterShift?: boolean }>`
  margin-inline: -0.375rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: var(--radius);
  ${(p) => (p.$filterShift) && css`
    background-color: var(--muted);
  `}
  padding-inline: 0.375rem;
  padding-block: 0.125rem;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  &:enabled {
    &:hover {
      @media (hover: hover) {
        background-color: var(--muted);
      }
    }
  }
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Pressable = styled(ButtonBase)<{ $segmentFilter?: boolean; $tone: RuleSet<object> }>`
  min-width: 0.25rem;
  ${(p) => (p.$segmentFilter) && css`
    opacity: 45%;
  `}
  transition-property: flex-grow;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  --tw-duration: 300ms;
  transition-duration: 300ms;
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-ring-offset-width: 1px;
    --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  @media (prefers-reduced-motion: reduce) {
    transition-property: none;
  }
  ${(p) => p.$tone}
`;

export const Text9 = styled(Text)<{ $tone: RuleSet<object> }>`
  height: 0.625rem;
  width: 0.625rem;
  border-radius: 3px;
  ${(p) => p.$tone}
`;

export const StyledPressable = styled(Pressable).attrs<{ $flexGrow: string | number }>((p) => ({ style: { "--flexGrow": p.$flexGrow } }))<{ $flexGrow: string | number }>`
  flex-grow: var(--flexGrow);
  flex-basis: 0;
`;
