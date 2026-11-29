"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { Anchor } from "@ui/components/anchor";
import { ModalHeader, ModalBody, ModalContent } from "@ui/components/modal";
import { PlusIcon, ReceiptIcon, FileTextIcon } from "@ui/icons";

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

export const Text2 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Row = styled(Box)`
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
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
  @media (width < 40rem) {
    &>*:last-child:nth-child(odd) {
      grid-column: span 2 / span 2;
    }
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

export const Box6 = styled(Box)`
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

export const Box7 = styled(Box)`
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
  @media (width >= 48rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Box8 = styled(Box)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  padding: 1rem;
`;

export const Row2 = styled(Box)`
  margin-bottom: 0.5rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box9 = styled(Box)`
  min-width: 0rem;
`;

export const Row3 = styled(Box)`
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
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Box10 = styled(Box)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row4 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  gap: 0.25rem;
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

export const Row5 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  column-gap: 1rem;
  row-gap: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledAnchor = styled(Anchor)`
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const StyledAnchor2 = styled(Anchor)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Row6 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Box11 = styled(Box)<{ $deploymentIsActive?: boolean }>`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (p.$deploymentIsActive) && css`
    background-color: var(--card);
  `}
  ${(p) => (!p.$deploymentIsActive) && css`
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 30%, transparent);
    }
  `}
  padding: 1rem;
  ${(p) => (!p.$deploymentIsActive) && css`
    opacity: 70%;
  `}
`;

export const Row7 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledModalHeader = styled(ModalHeader)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding-inline: 1.25rem !important;
  padding-block: 1rem !important;
  @media (width >= 40rem) {
    padding-inline: 1.5rem !important;
  }
`;

export const StyledModalBody = styled(ModalBody)`
  padding: 1rem !important;
  @media (width >= 40rem) {
    padding: 1.5rem !important;
  }
`;

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.5rem;
`;

export const StyledReceiptIcon = styled(ReceiptIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 32rem;
`;

export const StyledFileTextIcon = styled(FileTextIcon)<{ $entryAttachmentCount?: boolean }>`
  ${(p) => (p.$entryAttachmentCount) && css`
    margin-right: 0.375rem;
  `}
  ${(p) => (!p.$entryAttachmentCount) && css`
    margin-right: 0;
  `}
`;
