"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Input } from "@ui/components/input";
import { Spinner } from "@ui/components/spinner";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const StyledInput = styled(Input)<{ $error?: boolean }>`
  ${(p) => (p.$error) && css`
    border-color: var(--destructive);
  `}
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

export const StyledModalContent = styled(ModalContent)`
  max-width: 24rem;
  padding: 0;
`;
