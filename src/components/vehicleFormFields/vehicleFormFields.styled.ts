"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { Button } from "@ui/components/button";

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const StyledButton = styled(Button)`
  height: auto;
  width: fit-content;
  justify-content: flex-start;
  padding: 0rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;
