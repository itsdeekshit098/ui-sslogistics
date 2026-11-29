"use client";

import styled from "styled-components";
import { FormGrid } from "@ui/components/formGrid";
import { FormField } from "@ui/components/formField";
import { Alert } from "@ui/components/alert";
import { Text } from "@ui/components/text";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const StyledFormGrid = styled(FormGrid)`
  margin-top: 0.5rem;
`;

export const StyledFormField = styled(FormField)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const StyledAlert = styled(Alert)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const Text2 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const StyledAlert2 = styled(Alert)`
  margin-top: 1rem;
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 44rem;
  padding: 0;
`;
