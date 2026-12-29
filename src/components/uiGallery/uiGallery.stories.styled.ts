"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { NumberInput } from "@ui/components/numberInput";
import { MoneyInput } from "@ui/components/moneyInput";
import { SelectTrigger } from "@ui/components/select";
import { Text, Paragraph } from "@ui/components/text";
import { Card } from "@ui/components/card";
import { Panel } from "@ui/patterns/panel";
import { StatStrip } from "@ui/patterns/statStrip";

export const Row2 = styled(Box)`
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

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledInput = styled(Input)`
  max-width: 20rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const StyledTextarea = styled(Textarea)`
  max-width: 24rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const StyledNumberInput = styled(NumberInput)`
  max-width: 10rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const StyledMoneyInput = styled(MoneyInput)`
  max-width: 12rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  max-width: 20rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Box2 = styled(Box)`
  width: 100%;
  max-width: 20rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box3 = styled(Box)`
  width: 100%;
`;

export const Text2 = styled(Text)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
`;

export const StyledCard = styled(Card)`
  width: 100%;
  max-width: 24rem;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledCard2 = styled(Card)`
  width: 18rem;
`;

export const Stack4 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Stack5 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 2rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width >= 48rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const Stack6 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  padding: 1rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text3 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Text4 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Text5 = styled(Text)`
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width >= 48rem) {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
`;

export const Row4 = styled(Box)`
  display: flex;
  height: 3rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row5 = styled(Box)`
  display: flex;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row6 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box4 = styled(Box)`
  height: 2.5rem;
  width: 7rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
`;

export const Row7 = styled(Text)`
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: center;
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

export const Stack7 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row8 = styled(Box)`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding-bottom: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text6 = styled(Text)`
  width: 2rem;
  flex-shrink: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row9 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  padding-top: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text7 = styled(Text)`
  --tw-font-weight: 400;
  font-weight: 400;
`;

export const Text8 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Text9 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Text10 = styled(Text)`
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Row10 = styled(Box)`
  display: flex;
  gap: 1.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Row11 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledPanel = styled(Panel)`
  width: 100%;
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const StyledStatStrip = styled(StatStrip)`
  width: 100%;
`;

export const Box5 = styled(Box)`
  width: 100%;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  --tw-border-style: dashed;
  border-style: dashed;
  border-color: var(--border);
  background-color: var(--muted);
  padding-block: 1rem;
`;

export const Box6 = styled(Box)`
  border-radius: var(--radius);
  background-color: var(--card);
  padding: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--foreground);
`;

/** One line of the type-scale demo: `$scale` is the size rule as CSS text. */
export const TypeSample = styled(Text)<{ $scale: string }>`
  ${(p) => css`${p.$scale}`}
  min-width: 0;
  color: var(--foreground);
`;

export const StyledBox4 = styled(Box4)`
  border-color: var(--border);
`;

export const StyledBox42 = styled(Box4)`
  border-color: var(--input);
`;

export const StyledStack6 = styled(Stack6).attrs<{ $background: string | number }>((p) => ({ style: { "--background": p.$background } }))<{ $background: string | number }>`
  background: var(--background);
`;

export const StyledRow4 = styled(Row4).attrs<{ $background: string | number; $color: string | number }>((p) => ({ style: { "--background": p.$background, "--color": p.$color } }))<{ $background: string | number; $color: string | number }>`
  background: var(--background);
  color: var(--color);
`;

export const StyledRow5 = styled(Row5).attrs<{ $background: string | number; $color: string | number }>((p) => ({ style: { "--background": p.$background, "--color": p.$color } }))<{ $background: string | number; $color: string | number }>`
  background: var(--background);
  color: var(--color);
`;
