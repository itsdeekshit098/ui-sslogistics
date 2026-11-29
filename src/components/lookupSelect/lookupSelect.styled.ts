"use client";

import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import styled from "styled-components";
import { Text } from "@ui/components/text";
import { Spinner } from "@ui/components/spinner";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(FormField)`
  margin-top: 0.5rem;
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 24rem;
  padding: 0;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
