"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

export const Row = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  padding-block: 0.125rem;
`;

export const Make = styled(Text)`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;
