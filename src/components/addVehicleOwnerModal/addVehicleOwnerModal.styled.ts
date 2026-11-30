"use client";

import { Alert } from "@ui/components/alert";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
