"use client";

import { ReactElement } from "react";
import styled from "styled-components";
import { Combobox, type ComboboxProps } from "@ui/components/combobox";
import { Box } from "@ui/components/box";
import { SelectTrigger } from "@ui/components/select";
import { LookupSelect } from "@/components/lookupSelect";
import { Input } from "@ui/components/input";
import { Text } from "@ui/components/text";

export const StyledLookupSelect = styled(LookupSelect)`
  width: 100%;
`;

export const Box5 = styled(Box)`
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

export const Box6 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Box7 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  /* Tab labels line up with the content below: its padding less the tab's own. */
  padding: 0.25rem 0.25rem 0;
  @media (width >= 40rem) {
    padding: 0.25rem 0.75rem 0;
  }
`;

export const Box8 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Box9 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  @media (width < 40rem) {
    flex-wrap: nowrap;
  }
  @media (width < 40rem) {
    gap: 0.5rem;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box10 = styled(Box)`
  position: relative;
  width: 100%;
  min-width: 0rem;
  @media (width < 40rem) {
    flex: 1;
  }
  @media (width >= 40rem) {
    max-width: 24rem;
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const LoansSearchInput = styled(Input)`
  background-color: var(--d-field);
  @media (width < 48rem) {
    background-color: var(--card);
  }
`;

/** A filter combobox in the drawer, full width. Generic like `Combobox<T>`. */
export const FilterCombobox = styled(Combobox)`
  width: 100%;
` as unknown as <T>(props: ComboboxProps<T>) => ReactElement;

/** What sits opposite the search box: "Clear all" and the Filters button. */
/** The drawer's pickers fill its width. */
export const DrawerSelectTrigger = styled(SelectTrigger)`
  width: 100%;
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
