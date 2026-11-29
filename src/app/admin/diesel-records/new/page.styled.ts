"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { AlertTriangleIcon, SaveIcon } from "@ui/icons";
import { CardContent } from "@ui/components/card";
import { Spinner } from "@ui/components/spinner";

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
  padding-inline: 1rem;
  padding-block: 1rem;
  @media (width >= 48rem) {
    :where(& > :not(:last-child)) {
      --tw-space-y-reverse: 0;
      margin-block-start: calc(2rem * var(--tw-space-y-reverse));
      margin-block-end: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
    }
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  @media (width >= 48rem) {
    gap: 1rem;
  }
`;

export const StyledButton = styled(Button)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
  @media (width >= 48rem) {
    font-size: 1.875rem;
    line-height: var(--tw-leading, calc(2.25 / 1.875));
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;

export const Grid = styled(Box)`
  display: grid;
  max-width: 42rem;
  gap: 1.5rem;
`;

export const Box3 = styled(Box)`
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
  padding-inline: 1rem;
  padding-block: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.25rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: oklch(94.5% 0.129 101.54);
  background-color: oklch(98.7% 0.026 102.212);
  padding-inline: 1rem;
  padding-block: 0.75rem;
  &:is(.dark *) {
    border-color: oklch(47.6% 0.114 61.907);
  }
  &:is(.dark *) {
    background-color: color-mix(in srgb, oklch(42.1% 0.095 57.708) 20%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, oklch(42.1% 0.095 57.708) 20%, transparent);
    }
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: oklch(47.6% 0.114 61.907);
  &:is(.dark *) {
    color: oklch(94.5% 0.129 101.54);
  }
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  flex-shrink: 0;
`;

export const StyledCardContent = styled(CardContent)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Box5 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

export const StyledButton2 = styled(Button)`
  flex: 1;
`;

export const Box6 = styled(Box)`
  border-radius: var(--radius);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text2 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
`;

export const StyledButton3 = styled(Button)`
  width: 100%;
  @media (width >= 40rem) {
    width: auto;
  }
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;
