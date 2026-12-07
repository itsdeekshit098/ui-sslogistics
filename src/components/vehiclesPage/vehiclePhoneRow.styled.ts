"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";

export const Main = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.1875rem;
`;

/** The plate, and the badge opposite it. */
export const Top = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.375rem 0.5rem;
  margin-bottom: 0.125rem;
`;

export const Line = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;
