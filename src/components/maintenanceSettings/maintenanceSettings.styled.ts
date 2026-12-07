"use client";

import styled, { css } from "styled-components";
import { Card, CardTitle, CardContent, CardFooter } from "@ui/components/card";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Paragraph } from "@ui/components/text";

export const MaintenanceSettingsCard = styled(Card)`
`;

export const Row = styled(CardTitle)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  @media (width >= 40rem) {
    font-size: 1.5rem;
    line-height: var(--tw-leading, calc(2 / 1.5));
  }
`;

export const StyledCardContent = styled(CardContent)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const MaintenanceStatusBanner = styled(Box)<{ $isOn?: boolean }>`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (p.$isOn) && css`
    border-color: oklch(87.9% 0.169 91.605);
  `}
  ${(p) => (!p.$isOn) && css`
    border-color: oklch(84.5% 0.143 164.978);
  `}
  ${(p) => (p.$isOn) && css`
    background-color: oklch(98.7% 0.022 95.277);
  `}
  ${(p) => (!p.$isOn) && css`
    background-color: oklch(97.9% 0.021 166.113);
  `}
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  ${(p) => (p.$isOn) && css`
    color: oklch(47.3% 0.137 46.201);
  `}
  ${(p) => (!p.$isOn) && css`
    color: oklch(43.2% 0.095 166.913);
  `}
  ${(p) => (p.$isOn) && css`
    &:is(.dark *) {
      border-color: oklch(47.3% 0.137 46.201);
    }
  `}
  ${(p) => (!p.$isOn) && css`
    &:is(.dark *) {
      border-color: oklch(43.2% 0.095 166.913);
    }
  `}
  ${(p) => (p.$isOn) && css`
    &:is(.dark *) {
      background-color: oklch(27.9% 0.077 45.635);
    }
  `}
  ${(p) => (!p.$isOn) && css`
    &:is(.dark *) {
      background-color: oklch(26.2% 0.051 172.552);
    }
  `}
  ${(p) => (p.$isOn) && css`
    &:is(.dark *) {
      color: oklch(87.9% 0.169 91.605);
    }
  `}
  ${(p) => (!p.$isOn) && css`
    &:is(.dark *) {
      color: oklch(84.5% 0.143 164.978);
    }
  `}
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledCardFooter = styled(CardFooter)`
  gap: 0.75rem;
`;

/** Phone: the switch that blocks everyone reads red but stays an outline until it is on. */
export const DangerOutline = styled(Button)`
  color: var(--destructive);
  border-color: color-mix(in oklab, var(--destructive) 45%, var(--border));
`;
