"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";
import { ButtonBase } from "@ui/components/buttonBase";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;
  font-family: system-ui, sans-serif;
`;

export const StyledHeading = styled(Heading)`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

export const StyledParagraph = styled(Paragraph)`
  color: #6b7280;
  font-size: 0.9375rem;
  max-width: 28rem;
  line-height: 1.6;
`;

export const StyledButtonBase = styled(ButtonBase)`
  padding: 0.625rem 1.5rem;
  border-radius: 9999px;
  border: 1px solid #d1d5db;
  cursor: pointer;
`;
