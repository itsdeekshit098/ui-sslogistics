"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { CardHeader, CardTitle, CardContent } from "@ui/components/card";
import { SearchIcon, PlusIcon } from "@ui/icons";
import { Input } from "@ui/components/input";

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
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  @media (width >= 48rem) {
    flex-direction: row;
  }
  @media (width >= 48rem) {
    align-items: center;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
  @media (width < 48rem) {
    display: none;
  }
  @media (width >= 48rem) {
    font-size: 1.875rem;
    line-height: var(--tw-leading, calc(2.25 / 1.875));
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;

export const AppAdminTripSheetsButton1 = styled(Button)`
  width: 100%;
  @media (width >= 48rem) {
    width: auto;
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

export const StyledSelectTrigger = styled(SelectTrigger)`
  width: 100%;
  @media (width >= 40rem) {
    width: 280px;
  }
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

export const Stack2 = styled(Box)`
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

export const Box3 = styled(Box)`
  position: relative;
  width: 100%;
  @media (width >= 40rem) {
    width: 16rem;
  }
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: 0.625rem;
  left: 0.5rem;
  color: var(--muted-foreground);
`;

export const AppAdminTripSheetsInput1 = styled(Input)`
  padding-left: 2rem;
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

export const Box4 = styled(Box)`
  display: block;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 48rem) {
    display: none;
  }
`;

export const Paragraph3 = styled(Paragraph)`
  padding-block: 2rem;
  text-align: center;
  color: var(--muted-foreground);
`;

export const Box5 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  padding: 0.75rem;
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

export const Box6 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.125rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.125rem * calc(1 - var(--tw-space-y-reverse)));
  }
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Box)`
  display: flex;
  justify-content: flex-end;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const AppAdminTripSheetsButton2 = styled(Button)`
  height: 1.75rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const Box7 = styled(Box)`
  display: none;
  @media (width >= 48rem) {
    display: block;
  }
`;

export const Text3 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.5rem;
`;
