"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { SelectTrigger } from "@ui/components/select";
import { Textarea } from "@ui/components/textarea";
import { Spinner } from "@ui/components/spinner";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const Grid = styled(Box)`
  margin-top: 0.5rem;
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  @media (width >= 40rem) {
    grid-column: span 2 / span 2;
  }
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const StyledInput = styled(Input)<{ $fieldErrorsName?: boolean }>`
  ${(p) => (p.$fieldErrorsName) && css`
    border-color: var(--destructive);
  `}
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledSelectTrigger = styled(SelectTrigger)<{ $fieldErrorsEntityKind?: boolean }>`
  ${(p) => (p.$fieldErrorsEntityKind) && css`
    border-color: var(--destructive);
  `}
`;

export const Text4 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledInput2 = styled(Input)<{ $fieldErrorsPhone?: boolean }>`
  ${(p) => (p.$fieldErrorsPhone) && css`
    border-color: var(--destructive);
  `}
`;

export const StyledInput3 = styled(Input)<{ $fieldErrorsEmail?: boolean }>`
  ${(p) => (p.$fieldErrorsEmail) && css`
    border-color: var(--destructive);
  `}
`;

export const StyledTextarea = styled(Textarea)<{ $fieldErrorsNotes?: boolean }>`
  ${(p) => (p.$fieldErrorsNotes) && css`
    border-color: var(--destructive);
  `}
`;

export const Text5 = styled(Text)`
  align-self: flex-end;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Box2 = styled(Box)`
  margin-top: 1rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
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
