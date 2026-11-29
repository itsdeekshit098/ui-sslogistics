"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { SearchIcon, CheckCircleIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { SelectTrigger } from "@ui/components/select";
import { Label } from "@ui/components/label";

export const Box2 = styled(Box)`
  --tw-font-weight: 500;
  font-weight: 500;
  white-space: nowrap;
  color: var(--foreground);
`;

export const Box3 = styled(Box)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text2 = styled(Text)`
  display: block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted-foreground);
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  white-space: nowrap;
  color: var(--muted-foreground);
`;

export const Box4 = styled(Box)`
  text-align: right;
  white-space: nowrap;
`;

export const Box5 = styled(Box)`
  color: var(--foreground);
`;

export const Box6 = styled(Box)<{ $bTotalCost?: boolean }>`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  ${(p) => (!p.$bTotalCost) && css`
    color: var(--destructive);
  `}
  ${(p) => (p.$bTotalCost) && css`
    color: oklch(59.6% 0.145 163.225);
  `}
`;

export const Text5 = styled(Text)`
  white-space: nowrap;
  color: var(--foreground);
`;

export const Box7 = styled(Box)`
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

export const StyledButton = styled(Button)`
  flex: 1;
  @media (width >= 40rem) {
    flex: none;
  }
`;

export const Stack = styled(Box)`
  display: flex;
  min-height: 500px;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box8 = styled(Box)`
  padding-inline: 1rem;
  padding-top: 1rem;
  @media (width >= 40rem) {
    padding-inline: 1.5rem;
  }
`;

export const Box9 = styled(Box)`
  flex: 1;
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Row2 = styled(Box)`
  margin-bottom: 1rem;
  display: flex;
  flex-direction: row;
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

export const Box10 = styled(Box)`
  position: relative;
  min-width: 0rem;
  flex: 1;
  @media (width >= 40rem) {
    width: 18rem;
  }
  @media (width >= 40rem) {
    flex: none;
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

export const TripBookingsSearchInput = styled(Input)`
  padding-left: 2.25rem;
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledButton2 = styled(Button)`
  color: var(--primary);
`;

export const StyledButton3 = styled(Button)`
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

export const Text6 = styled(Text)`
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

export const Box11 = styled(Box)`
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

export const Text7 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  align-items: center;
  border-radius: var(--badge-radius);
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  background-color: rgba(220, 38, 38, 0.1);
  color: var(--destructive);
`;

export const Row5 = styled(Text)`
  display: inline-flex;
  align-items: center;
  border-radius: var(--badge-radius);
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  background-color: rgba(217, 119, 6, 0.12);
  color: var(--warning-subtle-foreground);
`;

export const StyledCheckCircleIcon = styled(CheckCircleIcon)`
  margin-right: 0.5rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  background-color: var(--background);
`;

export const StyledText = styled(Text)`
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

export const StyledText2 = styled(Text)`
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
`;

export const StyledText3 = styled(Text)`
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--destructive);
`;

export const Row6 = styled(Text)`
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

export const Grid = styled(Box)<{ $fetching?: boolean }>`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--card-radius, 0.625rem);
  border: 1px solid var(--border);
  background-color: var(--card);
  ${(p) => (p.$fetching) && css`
    opacity: 0.5;
  `}
  ${(p) => (!p.$fetching) && css`
    opacity: 1;
  `}
  transition: opacity 0.2s ease;
`;

export const StyledText4 = styled(Text)<{ $summaryTotalProfit?: boolean }>`
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  ${(p) => (p.$summaryTotalProfit) && css`
    color: var(--success);
  `}
  ${(p) => (!p.$summaryTotalProfit) && css`
    color: var(--destructive);
  `}
`;

export const Row7 = styled(Text)<{ $statusConfirmed?: boolean; $statusCompleted?: boolean }>`
  display: inline-flex;
  align-items: center;
  border-radius: var(--badge-radius);
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  ${(p) => (p.$statusConfirmed) && css`
    background-color: rgba(37, 99, 235, 0.1);
    color: var(--primary);
  `}
  ${(p) => (!p.$statusConfirmed && p.$statusCompleted) && css`
    background-color: rgba(22, 163, 74, 0.1);
    color: var(--success);
  `}
  ${(p) => (!p.$statusConfirmed && !p.$statusCompleted) && css`
    background-color: rgba(107, 114, 128, 0.12);
    color: var(--muted-foreground);
  `}
`;
