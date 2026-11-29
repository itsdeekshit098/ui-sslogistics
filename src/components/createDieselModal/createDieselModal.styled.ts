"use client";

import styled, { css } from "styled-components";
import { ModalDescription, ModalContent } from "@ui/components/modal";
import { Box } from "@ui/components/box";
import { AlertTriangleIcon, SaveIcon } from "@ui/icons";
import { Text, Paragraph } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { Button } from "@ui/components/button";
import { Spinner } from "@ui/components/spinner";

export const StyledModalDescription = styled(ModalDescription)`
  display: none;
  @media (width >= 40rem) {
    display: block;
  }
`;

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box3 = styled(Box)`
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
  padding-inline: 1rem;
  padding-block: 0.75rem;
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--warning);
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  flex-shrink: 0;
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Box5 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const ComponentsCreateDieselModalCreateDieselModalInput1 = styled(Input)<{ $fieldErrorsDate?: boolean }>`
  ${(p) => (p.$fieldErrorsDate) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const ComponentsCreateDieselModalCreateDieselModalInput2 = styled(Input)<{ $fieldErrorsTime?: boolean }>`
  ${(p) => (p.$fieldErrorsTime) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row2 = styled(Button)`
  display: flex;
  height: auto;
  width: 100%;
  align-items: center;
  justify-content: flex-start;
  gap: 0.5rem;
  border-radius: 0;
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--primary);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const Row3 = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

export const ComponentsCreateDieselModalCreateDieselModalButton1 = styled(Button)`
  flex: 1;
`;

export const ComponentsCreateDieselModalCreateDieselModalInput4 = styled(Input)<{ $fieldErrorsCurrentOdo?: boolean }>`
  ${(p) => (p.$fieldErrorsCurrentOdo) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const ComponentsCreateDieselModalCreateDieselModalInput5 = styled(Input)<{ $fieldErrorsFuelLitres?: boolean }>`
  ${(p) => (p.$fieldErrorsFuelLitres) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const ComponentsCreateDieselModalCreateDieselModalInput6 = styled(Input)<{ $fieldErrorsPricePerL?: boolean }>`
  ${(p) => (p.$fieldErrorsPricePerL) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const Box6 = styled(Box)`
  border-radius: var(--radius);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text3 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Box7 = styled(Box)`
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
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Stack = styled(Box)`
  margin-top: 1rem;
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.75rem;
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  padding-top: 1rem;
  padding-bottom: 0.5rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
`;

export const ComponentsCreateDieselModalCreateDieselModalButton3 = styled(Button)`
  width: 100%;
  @media (width >= 40rem) {
    width: auto;
  }
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  width: 95vw;
  border-radius: var(--radius);
  @media (width >= 40rem) {
    max-width: 42rem;
  }
  @media (width >= 40rem) {
    border-radius: var(--radius);
  }
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;
