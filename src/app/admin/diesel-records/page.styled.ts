"use client";

import { ButtonBase } from "@ui/components/buttonBase";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Combobox } from "@ui/components/combobox";
import { CardHeader, CardTitle, CardContent } from "@ui/components/card";
import { Text } from "@ui/components/text";
import { Badge } from "@ui/components/badge";
import { AlertTriangleIcon } from "@ui/icons";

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
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
  padding-inline: 0.75rem;
  padding-block: 0.75rem;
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
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const DieselBackBtn = styled(Button)`
  margin-bottom: 0.5rem;
  margin-left: -0.5rem;
  width: fit-content;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  @media (width < 48rem) {
    display: none;
  }
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 1rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const DieselRecordsVehicleTypeahead = styled(Combobox)`
  width: 100%;
  @media (width >= 40rem) {
    width: 280px;
  }
` as unknown as typeof Combobox;

export const StyledButton = styled(Button)`
  flex-shrink: 0;
`;

export const StyledCardHeader = styled(CardHeader)`
  padding: 0.75rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    align-items: center;
  }
  @media (width >= 40rem) {
    justify-content: space-between;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledCardTitle = styled(CardTitle)`
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  @media (width >= 48rem) {
    font-size: 1.25rem;
    line-height: var(--tw-leading, calc(1.75 / 1.25));
  }
`;

export const StyledCardContent = styled(CardContent)`
  padding: 0.75rem;
  padding-top: 0rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 40rem) {
    padding-top: 0rem;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding-top: 0rem;
  }
`;

export const Box3 = styled(Box)`
  display: block;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 64rem) {
    display: none;
  }
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.375rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.375rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  padding: 0.625rem;
`;

export const Row2 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text2 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Row3 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.375rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledBadge = styled(Badge)<{ $recordExpectedKml?: boolean; $recordExpectedKml2?: boolean }>`
  ${(p) => (p.$recordExpectedKml && !p.$recordExpectedKml2) && css`
    background-color: var(--destructive);
  `}
  ${(p) => (!p.$recordExpectedKml) && css`
    background-color: var(--muted);
  `}
  ${(p) => (p.$recordExpectedKml && p.$recordExpectedKml2) && css`
    background-color: var(--success);
  `}
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  ${(p) => (!p.$recordExpectedKml) && css`
    color: var(--foreground);
  `}
`;

export const StyledBadge2 = styled(Badge)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
  @media (width < 48rem) {
    font-size: 11px;
  }
`;

export const StyledBadge3 = styled(Badge)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  @media (width < 48rem) {
    font-size: 11px;
  }
`;

export const Box5 = styled(Box)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 1rem;
  row-gap: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Box6 = styled(Box)<{ $recordDevPct?: boolean; $recordDevPct2?: boolean }>`
  ${(p) => (p.$recordDevPct) && css`
    --tw-font-weight: 500;
    font-weight: 500;
  `}
  ${(p) => (p.$recordDevPct && p.$recordDevPct2) && css`
    color: var(--destructive);
  `}
  ${(p) => (p.$recordDevPct && !p.$recordDevPct2) && css`
    color: var(--success);
  `}
`;

export const Box7 = styled(Box)`
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  border-radius: 0.25rem;
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.5rem;
  padding-block: 0.375rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Box8 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.25rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--warning);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--warning) 20%, transparent);
  }
  background-color: var(--warning);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--warning) 10%, transparent);
  }
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--warning);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  flex-shrink: 0;
  color: var(--warning);
`;

export const Row5 = styled(Box)`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledButton2 = styled(Button)`
  height: 1.75rem;
  padding-inline: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const Box9 = styled(Box)`
  display: none;
  @media (width >= 64rem) {
    display: block;
  }
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text5 = styled(Text)`
  white-space: nowrap;
`;

export const Text6 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text7 = styled(Text)<{ $rowKml?: boolean; $rowExpectedKml?: boolean; $rowExpectedKml2?: boolean }>`
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$rowKml && p.$rowExpectedKml && !p.$rowExpectedKml2) && css`
    color: var(--destructive);
  `}
  ${(p) => (p.$rowKml && p.$rowExpectedKml && p.$rowExpectedKml2) && css`
    color: var(--success);
  `}
`;

export const Text8 = styled(Text)<{ $rowDevPct?: boolean; $rowDevPct2?: boolean }>`
  ${(p) => (p.$rowDevPct) && css`
    --tw-font-weight: 500;
    font-weight: 500;
  `}
  ${(p) => (p.$rowDevPct && p.$rowDevPct2) && css`
    color: var(--destructive);
  `}
  ${(p) => (p.$rowDevPct && !p.$rowDevPct2) && css`
    color: var(--success);
  `}
`;

export const StyledBadge4 = styled(Badge)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  white-space: nowrap;
  @media (width < 48rem) {
    font-size: 11px;
  }
`;

export const Box10 = styled(Box)`
  max-width: 20rem;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.25rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  }
  padding-block: 0.25rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Row6 = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--background);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledAlertTriangleIcon2 = styled(AlertTriangleIcon)`
  margin-top: 0.125rem;
  flex-shrink: 0;
`;

export const Row7 = styled(Box)`
  display: flex;
  cursor: pointer;
  align-items: center;
  gap: 0.25rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledAlertTriangleIcon3 = styled(AlertTriangleIcon)`
  color: var(--warning-subtle-foreground);
`;

export const Text9 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  white-space: nowrap;
  color: var(--warning-subtle-foreground);
`;

export const Box11 = styled(Box)`
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--border);
  padding-top: 0.5rem;
`;

export const Box12 = styled(Box)`
  width: 100%;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.25rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
  padding: 0.75rem;
  text-align: left;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

/** A vehicle number that narrows the list to that vehicle. */
export const VehicleLink = styled(ButtonBase)`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--primary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  &:hover {
    @media (hover: hover) {
      text-decoration: underline;
    }
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
    border-radius: 0.25rem;
  }
`;
