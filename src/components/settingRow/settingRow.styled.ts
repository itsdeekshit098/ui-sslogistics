"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const Setting = styled(Box)`
  padding: 1.25rem;
  & + & {
    border-top: 1px solid ${desktop.lineSoft};
  }
`;

export const Line = styled(Box)`
  display: flex;
  align-items: center;
  gap: 1.25rem;
`;

export const Words = styled(Box)`
  flex: 1;
  min-width: 0;
`;

export const Name = styled(Heading)`
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.375rem;
  font-weight: 600;
`;

export const About = styled(Paragraph)`
  margin: 0.125rem 0 0;
  color: ${color.mutedForeground};
  overflow-wrap: anywhere;
`;

export const Trouble = styled(Box)`
  margin-top: 0.75rem;
`;
