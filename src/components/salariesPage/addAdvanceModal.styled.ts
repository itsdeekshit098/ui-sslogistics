"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 24rem;
`;
