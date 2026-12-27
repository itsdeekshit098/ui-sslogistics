"use client";

import { Alert } from "@ui/components/alert";
import styled from "styled-components";
import { ModalDescription, ModalContent } from "@ui/components/modal";
import { Box } from "@ui/components/box";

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

export const Box4 = styled(Box)`
  margin-top: 0.5rem;
  border-radius: var(--radius);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
  padding: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledModalContent = styled(ModalContent)`
  width: 95vw;
  border-radius: var(--radius);
  @media (width >= 40rem) {
    max-width: 42rem;
  }
  @media (width >= 48rem) {
    max-width: 45rem;
  }
  @media (width >= 40rem) {
    border-radius: var(--radius);
  }
`;

export const StyledError = styled(Alert)`
  margin-bottom: 0.5rem;
`;
