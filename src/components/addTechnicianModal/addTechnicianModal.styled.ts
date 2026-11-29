"use client";

import styled, { css } from "styled-components";
import { Spinner } from "@ui/components/spinner";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Button } from "@ui/components/button";
import { PlusIcon, SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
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
  color: var(--destructive);
  font-size: 0.75rem;
  margin-top: 0.25rem;
`;

export const StyledInput2 = styled(Input)<{ $fieldErrorsPhone?: boolean }>`
  ${(p) => (p.$fieldErrorsPhone) && css`
    border-color: var(--destructive);
  `}
`;

export const StyledLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--foreground);
`;

export const Row = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const Row2 = styled(Box)<{ $selected?: boolean }>`
  padding: 0.375rem 0.75rem;
  border-radius: var(--badge-radius);
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--border);
  background-color: var(--background);
  color: var(--foreground);
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  user-select: none;
  display: flex;
  align-items: center;
  ${(p) => (p.$selected) && css`
    background-color: var(--primary);
    color: var(--primary-foreground);
    border-color: var(--primary);
  `}
`;

export const Row3 = styled(Box)`
  padding: 0.375rem 0.75rem;
  border-radius: var(--badge-radius);
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--border);
  background-color: var(--background);
  color: var(--foreground);
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  user-select: none;
  display: flex;
  align-items: center;
  background-color: var(--primary);
  color: var(--primary-foreground);
  border-color: var(--primary);
`;

export const Row4 = styled(Text)`
  margin-left: 0.375rem;
  cursor: pointer;
  opacity: 0.7;
  display: inline-flex;
  align-items: center;
`;

export const Row5 = styled(Box)`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

export const StyledInput3 = styled(Input)`
  flex: 1;
`;

export const StyledButton = styled(Button)`
  flex-shrink: 0;
`;

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.25rem;
`;

export const StyledBox = styled(Box)`
  background-color: var(--destructive-subtle);
  color: var(--destructive-subtle-foreground);
  padding: 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  border: 1px solid var(--destructive);
  margin-top: 1rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 32rem;
  padding: 0;
`;
