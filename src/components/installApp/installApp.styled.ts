"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";

/** A card in the Menu screen, shaped like the Theme row below it. */
export const Card = styled(Box)`
  display: flex;
  min-height: 3.5rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.5rem 0.625rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  color: var(--muted-foreground);
  & > svg {
    flex-shrink: 0;
  }
`;

export const Text = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const Title = styled(Paragraph)`
  font-size: 0.9375rem;
  line-height: 1.3;
  color: var(--foreground);
`;

export const Help = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;
