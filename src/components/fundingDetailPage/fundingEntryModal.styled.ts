"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Alert } from "@ui/components/alert";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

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
