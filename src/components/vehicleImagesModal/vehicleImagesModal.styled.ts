"use client";

import styled from "styled-components";
import { Paragraph } from "@ui/components/text";
import { ModalHeader, ModalBody, ModalContent } from "@ui/components/modal";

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
  max-width: 44rem;
`;

export const Note = styled(Paragraph)`
  color: var(--muted-foreground);
`;
