"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Alert } from "@ui/components/alert";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const StyledAlert = styled(Alert)`
  margin-top: 1rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;

/** Two short fields side by side on a phone, one under the other when a whole date would not fit. */
export const Pair = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  gap: 0.75rem;
`;
