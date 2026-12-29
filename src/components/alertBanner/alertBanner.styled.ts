"use client";

import styled, { keyframes } from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { Box } from "@ui/components/box";
import { Image } from "@ui/components/image";
import { Text } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

const drop = keyframes`
  from { transform: translateY(-120%); }
`;

export const Place = styled(Box)`
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + 0.5rem);
  right: 0.5rem;
  left: 0.5rem;
  /* Over the top bar, under a sheet: a form being filled in stays in front. */
  z-index: 38;
  touch-action: none;
`;

export const Card = styled(ButtonBase)`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  border: 1px solid var(--border);
  border-radius: 1.375rem;
  background-color: var(--card);
  color: var(--foreground);
  box-shadow: var(--shadow-xl);
  text-align: left;
  @media (prefers-reduced-motion: no-preference) {
    animation: ${drop} 320ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards;
  }
`;

export const Icon = styled(Image)`
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${phone.radiusIcon};
`;

export const Words = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const Title = styled(Text)`
  display: block;
  ${phoneText(phoneType.row)}
`;

export const Line = styled(Text)`
  display: block;
  ${phoneText(phoneType.secondary)}
  color: var(--muted-foreground);
`;

export const Now = styled(Text)`
  flex: none;
  align-self: flex-start;
  ${phoneText(phoneType.caption)}
  color: var(--muted-foreground);
`;
