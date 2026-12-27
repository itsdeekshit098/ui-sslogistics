"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Heading, Paragraph } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const TwoSides = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 15rem;
  align-items: start;
  gap: 1.5rem;
  @media (width < 56rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Side = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: ${desktop.radiusBox};
  background-color: ${desktop.raised};
`;

export const SideTitle = styled(Heading)`
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
`;

export const SideNote = styled(Paragraph)`
  margin: 0;
  color: ${color.mutedForeground};
  font-size: 0.8125rem;
  line-height: 1.25rem;
`;

export const MoreButton = styled(Button)`
  align-self: flex-start;
  padding-inline: 0;
`;
