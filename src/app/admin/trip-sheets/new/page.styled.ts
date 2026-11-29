"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Heading, Paragraph } from "@ui/components/text";
import { CardContent } from "@ui/components/card";
import { SaveIcon } from "@ui/icons";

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
  padding-inline: 1rem;
  padding-block: 1rem;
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
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  @media (width >= 48rem) {
    gap: 1rem;
  }
`;

export const AppAdminTripSheetsNewButton1 = styled(Button)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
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

export const Grid = styled(Box)`
  display: grid;
  max-width: 42rem;
  gap: 1.5rem;
`;

export const StyledCardContent = styled(CardContent)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Box3 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    gap: 1rem;
  }
`;

export const AppAdminTripSheetsNewButton2 = styled(Button)`
  width: 100%;
  @media (width >= 40rem) {
    width: auto;
  }
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;
