"use client";

import { Alert } from "@ui/components/alert";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ModalHeader, ModalBody, ModalContent } from "@ui/components/modal";

export const Box2 = styled(Box)`
  width: 100%;
  max-width: var(--page-max-width);
  margin-inline: auto;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  --tw-duration: 200ms;
  transition-duration: 200ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: backwards;
  --tw-enter-opacity: 0;
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Box3 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Box4 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  /* Tab labels line up with the content below: its padding less the tab's own. */
  padding: 0.25rem 0.25rem 0;
  @media (width >= 40rem) {
    padding: 0.25rem 0.75rem 0;
  }
  /* Phones: the pill switch sits on the page with no line under it. */
  @media (width < 48rem) {
    border-bottom-width: 0;
    padding: 0 0 0.75rem;
  }
`;

export const Box5 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Box7 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Row6 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledModalHeader = styled(ModalHeader)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding-inline: 1.25rem !important;
  padding-block: 1rem !important;
  @media (width >= 40rem) {
    padding-inline: 1.5rem !important;
  }
`;

export const StyledModalBody = styled(ModalBody)`
  padding: 1rem !important;
  @media (width >= 40rem) {
    padding: 1.5rem !important;
  }
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 32rem;
`;

export const StyledError = styled(Alert)`
  margin-bottom: 1rem;
`;
