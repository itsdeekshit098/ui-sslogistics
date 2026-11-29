"use client";

import { ReactElement } from "react";
import styled, { css } from "styled-components";
import { Combobox, type ComboboxProps } from "@ui/components/combobox";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { SelectTrigger } from "@ui/components/select";
import { LookupSelect } from "@/components/lookupSelect";
import { SearchIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Button } from "@ui/components/button";
import { List, ListItem } from "@ui/components/list";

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

export const Stack2 = styled(Box)`
  display: flex;
  min-width: 7rem;
  flex-direction: column;
  gap: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box2 = styled(Box)`
  height: 0.375rem;
  width: 100%;
  overflow: hidden;
  border-radius: calc(infinity * 1px);
  background-color: var(--muted);
`;

export const Box3 = styled(Box)`
  height: 100%;
  border-radius: calc(infinity * 1px);
  background-color: var(--primary);
`;

export const Text4 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Text5 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  white-space: nowrap;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text6 = styled(Text)<{ $isOverdue?: boolean }>`
  ${(p) => (p.$isOverdue) && css`
    --tw-font-weight: 500;
    font-weight: 500;
    color: var(--destructive);
  `}
`;

export const Text7 = styled(Text)<{ $isOverdue?: boolean }>`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  ${(p) => (p.$isOverdue) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$isOverdue) && css`
    color: var(--muted-foreground);
  `}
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

export const Box4 = styled(Box)`
  flex-shrink: 0;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  width: 100%;
  @media (width >= 40rem) {
    width: 16rem;
  }
`;

export const StyledLookupSelect = styled(LookupSelect)<{ $inSheet?: boolean }>`
  width: 100%;
  ${(p) => (!p.$inSheet) && css`
    @media (width >= 40rem) {
      width: 11rem;
    }
  `}
`;

export const Box5 = styled(Box)`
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
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  @media (width < 80rem) {
    &>*:last-child:nth-child(odd) {
      grid-column: span 2 / span 2;
    }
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
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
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

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const LoansSearchInput = styled(Input)`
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

export const StyledButton2 = styled(Button)`
  position: relative;
  height: 2.75rem;
  flex-shrink: 0;
  gap: 0.375rem;
  padding-inline: 0.75rem;
  @media (width >= 40rem) {
    display: none;
  }
`;

export const Row3 = styled(Text)`
  display: flex;
  height: 1.25rem;
  min-width: 1.25rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--radius) - 2px);
  background-color: var(--primary);
  padding-inline: 0.25rem;
  font-size: 11px;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--primary-foreground);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box11 = styled(Box)`
  display: contents;
  @media (width < 40rem) {
    display: none;
  }
`;

export const Row4 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const LoansOverdueToggle = styled(Button)<{ $overdueOnly?: boolean }>`
  ${(p) => (p.$overdueOnly) && css`
    border-color: var(--destructive);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--destructive) 40%, transparent);
    }
    background-color: var(--destructive-subtle);
  `}
  color: var(--destructive);
  ${(p) => (p.$overdueOnly) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--destructive-subtle);
      }
    }
  `}
`;

export const Box12 = styled(Box)`
  width: 100%;
  @media (width >= 40rem) {
    margin-left: auto;
  }
  @media (width >= 40rem) {
    width: auto;
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Row5 = styled(Box)`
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

export const Text8 = styled(Text)`
  min-width: 9rem;
  text-align: center;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Row6 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box13 = styled(Box)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text9 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Box14 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box15 = styled(Box)<{ $dayIsOverdue?: boolean; $isToday?: boolean }>`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (!p.$dayIsOverdue && !p.$isToday) && css`
    border-color: var(--border);
  `}
  ${(p) => (p.$dayIsOverdue) && css`
    border-color: var(--destructive);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--destructive) 30%, transparent);
    }
  `}
  ${(p) => (!p.$dayIsOverdue && p.$isToday) && css`
    border-color: var(--primary);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--primary) 40%, transparent);
    }
  `}
  ${(p) => (!p.$dayIsOverdue) && css`
    background-color: var(--card);
  `}
  ${(p) => (p.$dayIsOverdue) && css`
    background-color: var(--destructive-subtle);
  `}
  padding: 1rem;
  ${(p) => (!p.$dayIsOverdue && p.$isToday) && css`
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    --tw-ring-color: var(--primary);
    @supports (color: color-mix(in lab, red, red)) {
      --tw-ring-color: color-mix(in oklab, var(--primary) 20%, transparent);
    }
  `}
`;

export const Row7 = styled(Box)`
  margin-bottom: 0.75rem;
  display: flex;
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

export const StyledList = styled(List)`
  :where(& > :not(:last-child)) {
    --tw-divide-y-reverse: 0;
    border-bottom-style: var(--tw-border-style);
    border-top-style: var(--tw-border-style);
    border-top-width: calc(1px * var(--tw-divide-y-reverse));
    border-bottom-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  }
  :where(& > :not(:last-child)) {
    border-color: var(--border);
  }
`;

export const Row8 = styled(ListItem)`
  display: flex;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-block: 0.5rem;
  &:hover {
    @media (hover: hover) {
      background-color: var(--accent);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--accent) 40%, transparent);
      }
    }
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box16 = styled(Box)`
  min-width: 0rem;
`;

export const Box17 = styled(Box)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Box18 = styled(Box)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Row9 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text10 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
`;

/** A filter combobox: full width in the phone sheet, 13rem wide on a page. Generic like `Combobox<T>`. */
export const FilterCombobox = styled(Combobox)<{ $inSheet?: boolean }>`
  width: 100%;
  ${(p) => !p.$inSheet && css`
    @media (width >= 40rem) {
      width: 13rem;
    }
  `}
` as unknown as <T>(props: ComboboxProps<T> & { $inSheet?: boolean }) => ReactElement;

export const StyledBox3 = styled(Box3).attrs<{ $width: string | number }>((p) => ({ style: { "--width": p.$width } }))<{ $width: string | number }>`
  width: var(--width);
`;
