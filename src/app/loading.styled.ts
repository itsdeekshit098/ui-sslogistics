"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
`;

export const StyledText = styled(Text)`
  font-size: 0.875rem;
  color: var(--muted-foreground);
  font-weight: 500;
`;
