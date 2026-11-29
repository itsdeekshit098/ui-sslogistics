"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";
import { List, ListItem } from "@ui/components/list";
import { Spinner } from "@ui/components/spinner";
import { Input } from "@ui/components/input";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const Box2 = styled(Box)`
  margin-top: 1rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--warning);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--warning) 40%, transparent);
  }
  background-color: var(--warning-subtle);
  padding: 0.75rem;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--warning-subtle-foreground);
`;

export const Stack = styled(List)`
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Item = styled(ListItem)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--foreground);
`;

export const Text2 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Paragraph3 = styled(Paragraph)`
  margin-top: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const Stack3 = styled(Box)`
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
