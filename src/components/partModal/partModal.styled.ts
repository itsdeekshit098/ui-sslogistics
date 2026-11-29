"use client";

import styled from "styled-components";
import { Spinner } from "@ui/components/spinner";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { SaveIcon } from "@ui/icons";
import { ModalContent } from "@ui/components/modal";

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1 1 200px;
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
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  flex: 1;
  min-width: 120px;
`;

export const StyledInput = styled(Input)`
  opacity: 0.7;
  cursor: default;
`;

export const StyledTextarea = styled(Textarea)`
  min-height: 80px;
  resize: vertical;
`;

export const StyledBox = styled(Box)`
  padding: 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid color-mix(in srgb, var(--destructive) 20%, transparent);
  background-color: color-mix(in srgb, var(--destructive) 8%, transparent);
  font-size: 0.875rem;
  color: var(--destructive);
  margin-top: 1rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 42rem;
  padding: 0;
`;
