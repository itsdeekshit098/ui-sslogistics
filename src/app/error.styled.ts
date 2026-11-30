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
  min-height: 60vh;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;
`;

export const Row = styled(Box)`
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background-color: rgba(239, 68, 68, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
`;

export const StyledHeading = styled(Heading)`
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 0.5rem;
`;

export const StyledParagraph = styled(Paragraph)`
  color: var(--muted-foreground);
  font-size: 0.9375rem;
  max-width: 28rem;
  line-height: 1.6;
`;

export const StyledButton = styled(Button)`
  padding: 0.625rem 1.5rem;
  border-radius: 9999px;
`;
