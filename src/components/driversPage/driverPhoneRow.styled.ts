"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** A driver's day as bars, one per shift they run: green for worked, grey for not. */
export const Bars = styled(Box)`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.1875rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--m-radius-control);
  background-color: var(--muted);
`;

export const Bar = styled(Box)<{ $on: boolean }>`
  width: 0.3125rem;
  height: 1.125rem;
  border-radius: 0.125rem;
  background-color: ${(p) => (p.$on ? "var(--success)" : "color-mix(in oklab, var(--muted-foreground) 35%, transparent)")};
`;
