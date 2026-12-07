"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Text } from "@ui/components/text";
import { Anchor } from "@ui/components/anchor";
import { ModalContent } from "@ui/components/modal";
import { Frame } from "@ui/components/frame";
import { Image } from "@ui/components/image";

export const Row = styled(Box)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 0.75rem;
  padding-right: 3.5rem;
  @media (width >= 40rem) {
    padding-inline: 1.25rem;
  }
  @media (width >= 40rem) {
    padding-block: 1rem;
  }
  @media (width >= 40rem) {
    padding-right: 3.5rem;
  }
`;

export const Heading2 = styled(Heading)`
  min-width: 0rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  @media (width >= 40rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;

export const Box2 = styled(Box)`
  flex-shrink: 0;
`;

export const Row2 = styled(Anchor)`
  display: inline-flex;
  height: 2rem;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  padding-inline: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Text2 = styled(Text)`
  display: none;
  @media (width >= 40rem) {
    display: inline;
  }
`;

export const Stack = styled(ModalContent)`
  display: flex;
  flex-direction: column;
  width: 90vw;
  max-width: 960px;
  height: 85vh;
  max-height: 85vh;
  overflow: hidden;
`;

export const Row3 = styled(Box)`
  flex: 1;
  min-height: 288px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: var(--muted);
  position: relative;
`;

export const Row4 = styled(Box)`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--muted);
  color: var(--muted-foreground);
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 32px;
  color: var(--muted-foreground);
  font-size: 0.875rem;
  text-align: center;
`;

export const StyledFrame = styled(Frame)<{ $isLoading?: boolean }>`
  width: 100%;
  height: 100%;
  border: none;
  ${(p) => (p.$isLoading) && css`
    display: none;
  `}
  ${(p) => (!p.$isLoading) && css`
    display: block;
  `}
`;

export const StyledImage = styled(Image)<{ $isLoading?: boolean }>`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  ${(p) => (p.$isLoading) && css`
    display: none;
  `}
  ${(p) => (!p.$isLoading) && css`
    display: block;
  `}
`;
