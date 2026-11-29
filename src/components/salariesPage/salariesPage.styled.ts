"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { Badge } from "@ui/components/badge";
import { Money } from "@ui/components/money";
import { SearchIcon, DownloadIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { ButtonBase } from "@ui/components/buttonBase";
import { NativeDateInput } from "@ui/components/nativeDateInput";
import { MonthPicker } from "@ui/components/monthPicker";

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
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--primary);
`;

export const Text5 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text6 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--primary);
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledBadge = styled(Badge)`
  align-self: flex-start;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledMoney = styled(Money)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const StyledBadge2 = styled(Badge)`
  align-self: flex-end;
`;

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 48rem) {
    display: none;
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

export const Box3 = styled(Box)`
  position: relative;
  min-width: 0rem;
  flex: 1;
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const SalariesSearchInput = styled(Input)`
  height: 2.25rem;
  border-color: transparent;
  background-color: var(--muted);
  padding-right: 2.25rem;
  padding-left: 2.25rem;
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-offset-width: 0px;
    --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  }
  @media (width < 48rem) {
    background-color: var(--card);
  }
  @media (width >= 48rem) {
    height: 2.5rem;
  }
`;

export const Row2 = styled(ButtonBase)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0rem;
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  align-items: center;
  justify-content: center;
  color: var(--muted-foreground);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Pressable = styled(ButtonBase)`
  height: 2.25rem;
  flex-shrink: 0;
  padding-inline: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--primary);
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row4 = styled(Box)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row5 = styled(ButtonBase)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--muted-foreground);
  &:disabled {
    opacity: 40%;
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
  min-width: 5.5rem;
  cursor: pointer;
  text-align: center;
  font-size: 1rem;
  line-height: var(--tw-leading, calc(1.5 / 1));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Text7 = styled(Text)`
  white-space: nowrap;
`;

export const SalariesMonthInput = styled(NativeDateInput)`
  position: absolute;
  inset: 0rem;
  height: 100%;
  width: 100%;
  cursor: pointer;
  opacity: 0%;
  &:disabled {
    cursor: default;
  }
`;

export const Row6 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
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
  color: var(--destructive);
`;

export const Paragraph3 = styled(Paragraph)`
  padding-inline: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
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
  @media (width < 48rem) {
    display: none;
  }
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

export const Box6 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row7 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 1rem;
  @media (width >= 40rem) {
    padding-inline: 1.5rem;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row8 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  @media (width >= 48rem) {
    gap: 0.5rem;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text8 = styled(Text)`
  min-width: 8.5rem;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const SalariesMonthInput2 = styled(MonthPicker)`
  margin-left: 0.25rem;
  @media (width < 40rem) {
    display: none;
  }
`;

export const Row9 = styled(Box)`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box7 = styled(Box)`
  position: relative;
  width: 100%;
  @media (width >= 40rem) {
    max-width: 20rem;
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const SalariesSearchInput2 = styled(Input)`
  background-color: var(--background);
  padding-right: 2.25rem;
  padding-left: 2.25rem;
  @media (width < 48rem) {
    background-color: var(--card);
  }
`;

export const Row10 = styled(ButtonBase)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0.25rem;
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  align-items: center;
  justify-content: center;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledDownloadIcon = styled(DownloadIcon)`
  margin-right: 0.5rem;
`;

export const Box8 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Paragraph4 = styled(Paragraph)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--warning);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--warning) 40%, transparent);
  }
  background-color: var(--warning-subtle);
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--warning-subtle-foreground);
`;

export const Paragraph5 = styled(Paragraph)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Box9 = styled(Box)`
  @media (width >= 64rem) {
    display: none;
  }
`;

export const Box10 = styled(Box)`
  @media (width < 64rem) {
    display: none;
  }
`;
