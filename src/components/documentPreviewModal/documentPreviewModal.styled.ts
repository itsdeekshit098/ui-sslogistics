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
  /* As a sheet: the standard sheet header (title 1.25rem from the edge, centred
     on the ×), with room on the right for Download and the ×. */
  @media (width < 40rem) {
    padding: 0.5rem 6.5rem 0.75rem 1.25rem;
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
  /* The sheet title size used by every other phone sheet. */
  @media (width < 40rem) {
    font-size: 1.0625rem;
    line-height: 1.3;
  }
`;

export const Box2 = styled(Box)`
  flex-shrink: 0;
  /* As a sheet: beside the ×, in the same band (the × is at 0.75rem, 2.5rem tall). */
  @media (width < 40rem) {
    position: absolute;
    top: 0.75rem;
    right: 3rem;
  }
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
  /* As a sheet: a plain 2.5rem icon button, the same as the × beside it. */
  @media (width < 40rem) {
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    border-width: 0;
    background-color: transparent;
    opacity: 0.7;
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
  /* On a phone the modal is a sheet that takes its height from
     --modal-height (else it shrinks to fit, and a document showed in a
     288px strip). A document needs the room: the sheet's full height. */
  @media (width < 48rem) {
    --modal-height: 92dvh;
  }
`;

export const Row3 = styled(Box)`
  flex: 1;
  min-height: 18rem;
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
