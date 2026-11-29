"use client";

import styled, { css } from "styled-components";
import { Text, Paragraph } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { UndoIcon, HandCoinsIcon, ReceiptIcon, BadgeCheckIcon } from "@ui/icons";

export const Text2 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text3 = styled(Text)`
  --tw-font-weight: 400;
  font-weight: 400;
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    display: none;
  }
`;

export const Text4 = styled(Text)<{ $statusBOUNCED?: boolean }>`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  ${(p) => (p.$statusBOUNCED) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$statusBOUNCED) && css`
    color: var(--muted-foreground);
  `}
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  opacity: 0%;
  transition-property: opacity;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  --tw-duration: 150ms;
  transition-duration: 150ms;
  &:is(:where(.group):focus-within *) {
    opacity: 100%;
  }
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      opacity: 100%;
    }
  }
  @media (hover:none) {
    opacity: 100%;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledButton = styled(Button)`
  color: var(--destructive);
  &:hover {
    @media (hover: hover) {
      background-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
      }
    }
  }
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text5 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text6 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Box2 = styled(Box)`
  width: 100%;
  @media (width >= 40rem) {
    max-width: 40rem;
  }
  @media (width >= 48rem) {
    max-width: 48rem;
  }
  @media (width >= 64rem) {
    max-width: 64rem;
  }
  @media (width >= 80rem) {
    max-width: 80rem;
  }
  @media (width >= 96rem) {
    max-width: 96rem;
  }
  margin-inline: auto;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  --tw-duration: 200ms;
  transition-duration: 200ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Grid = styled(Box)<{ $refreshing?: boolean }>`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  ${(p) => (p.$refreshing) && css`
    opacity: 60%;
  `}
  transition-property: opacity;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  --tw-duration: 200ms;
  transition-duration: 200ms;
  @media (width >= 64rem) {
    grid-template-columns: minmax(0,1.4fr) minmax(0,1fr);
  }
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 1rem;
  --tw-shadow: var(--card-shadow);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width >= 40rem) {
    gap: 1.25rem;
  }
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background-color: var(--muted);
  color: var(--muted-foreground);
`;

export const Text7 = styled(Text)`
  font-size: 0.6875rem;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
`;

export const Text8 = styled(Text)`
  font-size: 1.875rem;
  line-height: var(--tw-leading, calc(2.25 / 1.875));
  --tw-leading: 1.25;
  line-height: 1.25;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
  color: var(--foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
  @media (width >= 40rem) {
    font-size: 2.25rem;
    line-height: var(--tw-leading, calc(2.5 / 2.25));
  }
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--border);
  padding-top: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
`;

export const Text9 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Row5 = styled(Box)`
  margin-bottom: 0.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  column-gap: 0.75rem;
  row-gap: 0.125rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  @media (width >= 40rem) {
    font-size: 0.875rem;
    line-height: var(--tw-leading, calc(1.25 / 0.875));
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box3 = styled(Box)`
  height: 0.5rem;
  width: 100%;
  overflow: hidden;
  border-radius: calc(infinity * 1px);
  background-color: var(--muted);
`;

export const Box4 = styled(Box)`
  height: 100%;
  border-radius: calc(infinity * 1px);
  background-color: var(--primary);
  transition-property: all;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.75rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Grid3 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
  @media (width >= 64rem) {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
  @media (width < 40rem) {
    &>*:last-child:nth-child(odd) {
      grid-column: span 2 / span 2;
    }
  }
`;

export const Box5 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Box6 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Box7 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Box8 = styled(Box)`
  margin-bottom: 1rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledUndoIcon = styled(UndoIcon)`
  margin-right: 0.35rem;
`;

export const StyledHandCoinsIcon = styled(HandCoinsIcon)`
  margin-right: 0.5rem;
`;

export const StyledReceiptIcon = styled(ReceiptIcon)`
  margin-right: 0.5rem;
`;

export const StyledBadgeCheckIcon = styled(BadgeCheckIcon)`
  margin-right: 0.5rem;
`;

export const StyledBox4 = styled(Box4).attrs<{ $width: string | number }>((p) => ({ style: { "--width": p.$width } }))<{ $width: string | number }>`
  width: var(--width);
`;
