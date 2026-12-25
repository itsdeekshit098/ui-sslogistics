"use client";

import { Alert } from "@ui/components/alert";
import { tapArea } from "@ui/styles/mixins";
import styled, { css } from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { SelectTrigger } from "@ui/components/select";
import { Button } from "@ui/components/button";
import { Box } from "@ui/components/box";
import { Label } from "@ui/components/label";
import { Paragraph, Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";

export const StyledSelectTrigger = styled(SelectTrigger)``;

export const StyledButton = styled(Button)`
  margin-top: 0.25rem;
  width: 100%;
  justify-content: flex-start;
  color: var(--muted-foreground);
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
  /* Phone sheet: the sections are cards on the grey, 12px apart. */
  @media (max-width: 639.98px) {
    gap: 0.75rem;
    margin-top: 0;
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 500;
`;

export const StyledText = styled(Text)`
  color: var(--destructive);
  margin-left: 0.125rem;
`;

export const StyledText2 = styled(Text)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Row = styled(Box)`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin: 0;
`;

export const Row2 = styled(ButtonBase)`
  ${tapArea}
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  height: 2rem;
  padding: 0 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  flex-shrink: 0;
  line-height: 1;
  /* Same corners as the inputs and buttons around it. */
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid var(--border);
  background-color: var(--card);
  color: var(--foreground);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.125rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 48rem;
  padding: 0;
`;

export const StyledText3 = styled(Text)<{ $notesNOTESMAXLENGTH?: boolean }>`
  margin-left: auto;
  font-size: 0.75rem;
  ${(p) => (p.$notesNOTESMAXLENGTH) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$notesNOTESMAXLENGTH) && css`
    color: var(--muted-foreground);
  `}
`;

export const StyledInput = styled(Input)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledInput2 = styled(Input)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledInput3 = styled(Input)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledInput4 = styled(Input)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledSelectTrigger2 = styled(StyledSelectTrigger)``;

export const StyledTextarea = styled(Textarea)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;

/** On a phone: a heading over each group of fields, with a rule above all but the first. */
export const PhoneSection = styled(Paragraph)<{ $first?: boolean }>`
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--foreground);
  ${(p) => (p.$first ? "" : "margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid var(--border);")}
`;

/** Two fields side by side on a phone (dates, money). */
export const PhonePair = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
`;

/** A section heading with an action at its end (Route · Swap). */
export const PhoneSectionRow = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
`;

/* Chips are thumb targets here: 36px tall, all one size. */
export const PhoneHint = styled(Text)`
  display: block;
  margin-top: -0.5rem;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;
