"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { CardHeader, CardTitle, CardContent } from "@ui/components/card";
import { Button } from "@ui/components/button";
import { Text } from "@ui/components/text";
import { Badge } from "@ui/components/badge";
import { SelectTrigger } from "@ui/components/select";
import { Input } from "@ui/components/input";
import { ZapIcon, SettingsIcon } from "@ui/icons";
import { Label } from "@ui/components/label";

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
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--success);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--success) 20%, transparent);
  }
  background-color: var(--success);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--success) 10%, transparent);
  }
  padding-inline: 1rem;
  padding-block: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--success);
`;

export const StyledCardHeader = styled(CardHeader)`
  padding: 1rem;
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

export const Box5 = styled(Box)`
  width: 100%;
  @media (width >= 40rem) {
    width: 18rem;
  }
`;

export const StyledButton = styled(Button)`
  gap: 0.5rem;
  @media (width < 40rem) {
    height: 2.75rem;
  }
  @media (width < 40rem) {
    gap: 0.375rem;
  }
  @media (width < 40rem) {
    padding-inline: 0.75rem;
  }
`;

export const Text2 = styled(Text)`
  @media (width < 40rem) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
  }
`;

export const RepairRecordsExportBtn = styled(Button)`
  gap: 0.5rem;
  @media (width < 40rem) {
    height: 2.75rem;
  }
  @media (width < 40rem) {
    padding-inline: 0.75rem;
  }
`;

export const Text3 = styled(Text)`
  display: none;
  @media (width >= 40rem) {
    display: inline;
  }
`;

export const StyledButton2 = styled(Button)`
  color: var(--primary);
`;

export const StyledCardContent = styled(CardContent)`
  padding: 1rem;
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

export const Text4 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
  white-space: nowrap;
  color: var(--foreground);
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

export const StyledBadge = styled(Badge)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  @media (width < 48rem) {
    font-size: 11px;
  }
`;

export const Box6 = styled(Box)`
  margin-top: 1rem;
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  background-color: var(--background);
`;

export const StyledInput = styled(Input)`
  background-color: var(--background);
  @media (width < 48rem) {
    background-color: var(--card);
  }
`;

export const StyledText = styled(Text)`
  font-size: 1rem;
  font-weight: 600;
`;

export const StyledZapIcon = styled(ZapIcon)`
  color: var(--info);
  fill: var(--info);
`;

export const StyledSettingsIcon = styled(SettingsIcon)`
  color: var(--warning-subtle-foreground);
  fill: var(--warning-subtle-foreground);
`;

export const StyledText2 = styled(Text)`
  color: var(--primary);
  font-weight: 600;
`;

export const Row3 = styled(Text)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: var(--badge-radius);
  background-color: var(--primary);
  color: var(--primary-foreground);
  font-size: 0.6875rem;
  font-weight: 600;
  margin-left: 0.375rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
`;

export const StyledText3 = styled(Text)`
  white-space: nowrap;
  font-weight: 500;
`;

export const StyledText4 = styled(Text)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const StyledText5 = styled(Text)`
  text-transform: capitalize;
  font-weight: 500;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledLabel = styled(Label)`
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const Grid = styled(Box)<{ $recordsLoading?: boolean }>`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(190px, calc(50% - 0.375rem)), 1fr));
  gap: 0.75rem;
  width: 100%;
  ${(p) => (p.$recordsLoading) && css`
    opacity: 0.6;
  `}
  ${(p) => (!p.$recordsLoading) && css`
    opacity: 1;
  `}
  transition: opacity 0.25s ease;
`;

export const Row5 = styled(Text)<{ $categoryElectrical?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.5rem;
  ${(p) => (p.$categoryElectrical) && css`
    background-color: rgba(56, 189, 248, 0.12);
  `}
  ${(p) => (!p.$categoryElectrical) && css`
    background-color: rgba(249, 115, 22, 0.12);
  `}
  flex-shrink: 0;
`;
