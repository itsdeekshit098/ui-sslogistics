"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";
import Link from "next/link";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;
`;

export const StyledBox = styled(Box)`
  font-size: 5rem;
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1;
  color: var(--muted-foreground);
  opacity: 0.25;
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

export const StyledLink = styled(Link)`
  padding: 0.625rem 1.5rem;
  border-radius: 9999px;
  border: none;
  background-color: var(--primary);
  color: var(--primary-foreground);
  font-weight: 600;
  font-size: 0.875rem;
  text-decoration: none;
  transition: opacity 0.15s ease;
`;
