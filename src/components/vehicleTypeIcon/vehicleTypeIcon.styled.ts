"use client";

import styled from "styled-components";
import { Text } from "@ui/components/text";

export const Row = styled(Text)`
  display: inline-flex;
  height: 1.75rem;
  width: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background-color: var(--muted);
  color: var(--foreground);
`;
