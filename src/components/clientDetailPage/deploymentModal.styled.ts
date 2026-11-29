"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { FormField } from "@ui/components/formField";
import { Alert } from "@ui/components/alert";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const Row = styled(Box)`
  margin-bottom: 1rem;
  display: flex;
  gap: 0.5rem;
`;

export const StyledFormField = styled(FormField)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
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
  max-width: 40rem;
  padding: 0;
`;
