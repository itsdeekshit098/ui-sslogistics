"use client";

import styled from "styled-components";
import { Card, CardContent, CardFooter } from "@ui/components/card";
import { Button } from "@ui/components/button";
import { Paragraph } from "@ui/components/text";

export const MaintenanceSettingsCard = styled(Card)`
`;

export const StyledCardContent = styled(CardContent)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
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
  color: var(--destructive-subtle-foreground);
  border-color: color-mix(in oklab, var(--destructive) 45%, var(--border));
`;
