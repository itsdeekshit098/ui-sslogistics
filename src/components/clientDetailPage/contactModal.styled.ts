"use client";

import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Checkbox } from "@ui/components/checkbox";
import { ModalContent } from "@ui/components/modal";

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Stack = styled(FormField)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const StyledCheckbox = styled(Checkbox)`
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const Text4 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text5 = styled(Text)`
  margin-left: 0.25rem;
  color: var(--muted-foreground);
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 34rem;
  padding: 0;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
