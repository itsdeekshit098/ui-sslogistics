"use client";

import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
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

export const Row = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
`;

export const Row2 = styled(Box)`
  padding: 0.25rem;
  display: flex;
  gap: 0.5rem;
`;

export const Row3 = styled(Button)`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-top: 1px solid var(--border);
  background-color: var(--background);
  color: var(--primary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  border: none;
  text-align: center;
`;

export const Row4 = styled(Box)`
  display: flex;
  gap: 0.5rem;

  /* The number and its unit share the row evenly. */
  & > * {
    flex: 1 1 0;
    min-width: 0;
  }
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  flex: 1 1 0;
  min-width: 7rem;
`;

/** A figure the form works out: readable, but plainly not something to type into. */
export const StyledInput = styled(Input)`
  cursor: default;
  background-color: var(--muted);
  border-color: var(--border);
`;

export const StyledTextarea = styled(Textarea)`
  min-height: 80px;
  resize: vertical;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 42rem;
  padding: 0;
`;

export const FieldStack3 = styled(FormField)`
  flex: 1 1 200px;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
