"use client";

import { SelectTrigger } from "@ui/components/select";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { UserIcon, Building2Icon } from "@ui/icons";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";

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
  max-width: var(--page-max-width);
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
  animation-fill-mode: backwards;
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
  @media (width < 48rem) {
    flex-wrap: nowrap;
  }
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
  /* Phones: the search box and the filter button share one row. */
  @media (width < 48rem) {
    width: auto;
    max-width: none;
    min-width: 0;
    flex: 1;
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const ClientsSearchInput = styled(Input)`
  background-color: var(--background);
  @media (width < 48rem) {
    background-color: var(--card);
  }
`;

export const Box5 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

/** What sits opposite the search box: "Clear all" and the Filters button. */
export const ToolbarActions = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
  /* Phone search fields are 46px tall; the button beside them matches. */
  @media (width < 48rem) {
    [data-ui-filter-button] {
      height: 2.875rem;
    }
  }
`;

/** The drawer's pickers fill its width. */
export const DrawerSelectTrigger = styled(SelectTrigger)`
  width: 100%;
`;

/** Holds the phone filter chips, so the panel's phone rule (no side padding on its children) leaves the chips' own edge padding alone. */
export const PhoneChips = styled(Box)``;
