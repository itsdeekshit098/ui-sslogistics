"use client";

import styled, { css } from "styled-components";
import { Spinner } from "@ui/components/spinner";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledText = styled(Text)`
  color: var(--destructive);
  margin-left: 0.125rem;
`;

export const StyledInput = styled(Input)<{ $fieldErrorsName?: boolean }>`
  ${(p) => (p.$fieldErrorsName) && css`
    border-color: var(--destructive);
  `}
`;

export const StyledText2 = styled(Text)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
`;

export const StyledInput2 = styled(Input)<{ $fieldErrorsPhone?: boolean }>`
  ${(p) => (p.$fieldErrorsPhone) && css`
    border-color: var(--destructive);
  `}
`;

export const StyledBox = styled(Box)`
  padding: 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid rgba(239, 68, 68, 0.2);
  background-color: rgba(239, 68, 68, 0.05);
  font-size: 0.875rem;
  color: var(--destructive);
  margin-top: 1rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;
