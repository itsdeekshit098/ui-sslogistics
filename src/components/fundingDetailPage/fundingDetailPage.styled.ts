"use client";

import styled, { css } from "styled-components";
import { Text, Paragraph } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { UndoIcon, ReceiptIcon, HandCoinsIcon, PlusIcon, PencilIcon } from "@ui/icons";

export const Text2 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Stack = styled(Box)`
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

export const Row = styled(Box)`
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
  overflow-wrap: anywhere;
  color: var(--muted-foreground);
`;

export const Text6 = styled(Text)`
  overflow-wrap: anywhere;
  color: var(--muted-foreground);
`;

export const Row2 = styled(Box)`
  display: flex;
  justify-content: flex-end;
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  ${(p) => (p.$refreshing) && css`
    opacity: 60%;
  `}
  transition-property: opacity;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  --tw-duration: 200ms;
  transition-duration: 200ms;
  @media (width >= 40rem) {
    gap: 1rem;
  }
  @media (width >= 80rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const Box3 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Box4 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Box5 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Paragraph2 = styled(Paragraph)`
  margin-bottom: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledUndoIcon = styled(UndoIcon)`
  margin-right: 0.35rem;
`;

export const StyledReceiptIcon = styled(ReceiptIcon)`
  margin-right: 0.5rem;
`;

export const StyledHandCoinsIcon = styled(HandCoinsIcon)`
  margin-right: 0.5rem;
`;

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.5rem;
`;

export const StyledPencilIcon = styled(PencilIcon)`
  margin-right: 0.5rem;
`;
