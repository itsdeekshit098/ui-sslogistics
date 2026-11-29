"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Alert } from "@ui/components/alert";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const Box2 = styled(Box)`
  margin-bottom: 1rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Row = styled(Box)`
  display: flex;
  justify-content: space-between;
`;

export const Text2 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text3 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const StyledAlert = styled(Alert)`
  margin-top: 1rem;
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;
