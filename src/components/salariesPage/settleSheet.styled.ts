"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ModalContent } from "@ui/components/modal";

export const Content = styled(ModalContent)`
  max-width: 28rem;
  padding: 0;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: var(--m-gap-lg);
`;

/** Net pay on one line: what it is for, then the figure. */
export const NetPay = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--m-gap);
  font-weight: 600;
`;
