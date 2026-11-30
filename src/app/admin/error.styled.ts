"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";
import { Button } from "@ui/components/button";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;
`;

export const Row = styled(Box)`
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background-color: rgba(239, 68, 68, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
`;

export const StyledHeading = styled(Heading)`
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 0.375rem;
`;

export const StyledParagraph = styled(Paragraph)`
  color: var(--muted-foreground);
  font-size: 0.875rem;
  max-width: 24rem;
  line-height: 1.6;
`;

export const StyledButton = styled(Button)`
  padding: 0.5rem 1.25rem;
  border-radius: 9999px;
`;
