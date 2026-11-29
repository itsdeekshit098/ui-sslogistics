"use client";

import styled from "styled-components";
import { FormGrid } from "@ui/components/formGrid";
import { Box } from "@ui/components/box";
import { FormField } from "@ui/components/formField";
import { Text } from "@ui/components/text";
import { Alert } from "@ui/components/alert";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const StyledFormGrid = styled(FormGrid)`
  margin-top: 0.5rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const StyledFormField = styled(FormField)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const Text2 = styled(Text)`
  align-self: flex-end;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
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
  max-width: 42rem;
  padding: 0;
`;
