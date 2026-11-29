"use client";

import { Alert } from "@ui/components/alert";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
`;

export const StyledText = styled(Text)`
  color: var(--destructive);
  margin-left: 0.125rem;
`;

export const StyledText2 = styled(Text)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
