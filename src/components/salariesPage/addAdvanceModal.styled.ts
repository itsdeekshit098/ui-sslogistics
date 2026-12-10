"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";

export const Box2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  /* Side by side, a phone has no room for the whole date ("10 Dec 2…"). */
  @media (width < 48rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 24rem;
`;
