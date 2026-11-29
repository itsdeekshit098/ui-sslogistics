"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

export const Stack = styled(Box)`
  display: flex;
  width: 100%;
  height: 100dvh;
  flex-direction: column;
  overflow-x: hidden;
  overflow-y: auto;
  scroll-behavior: smooth;
  background: var(--background);
`;

export const StyledBox = styled(Box)`
  flex: 1 0 auto;
`;
