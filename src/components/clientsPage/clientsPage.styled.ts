"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { UserIcon, Building2Icon, SearchIcon } from "@ui/icons";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { Button } from "@ui/components/button";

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

export const StyledUserIcon = styled(UserIcon)`
  flex-shrink: 0;
  color: var(--muted-foreground);
`;

export const StyledBuilding2Icon = styled(Building2Icon)`
  flex-shrink: 0;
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

export const Text2 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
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
  @media (width >= 48rem) {
    :where(& > :not(:last-child)) {
      --tw-space-y-reverse: 0;
      margin-block-start: calc(2rem * var(--tw-space-y-reverse));
      margin-block-end: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
    }
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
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

export const Row3 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 1rem;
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

export const Box4 = styled(Box)`
  position: relative;
  width: 100%;
  max-width: 24rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const ClientsSearchInput = styled(Input)`
  background-color: var(--background);
  padding-right: 2.25rem;
  padding-left: 2.25rem;
  @media (width < 48rem) {
    background-color: var(--card);
  }
`;

export const StyledButton = styled(Button)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0.75rem;
  height: auto;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  padding: 0rem;
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: transparent;
    }
  }
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const StyledButton2 = styled(Button)<{ $hasDues?: boolean }>`
  ${(p) => (p.$hasDues) && css`
    border-color: var(--destructive);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--destructive) 40%, transparent);
    }
    background-color: var(--destructive-subtle);
  `}
  color: var(--destructive);
  ${(p) => (p.$hasDues) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--destructive-subtle);
      }
    }
  `}
`;

export const Box5 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;
