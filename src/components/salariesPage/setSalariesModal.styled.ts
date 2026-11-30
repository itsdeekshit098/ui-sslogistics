"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";

export const Content = styled(ModalContent)`
  max-width: 32rem;
`;

export const Rows = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-block: 1rem;
`;

export const Row = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 10rem;
  align-items: center;
  gap: 0.75rem;
`;

export const Name = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
`;

export const Failure = styled(Text)`
  grid-column: 1 / -1;
  font-size: 0.75rem;
  color: var(--destructive);
`;
