"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";
export { Lead } from "@/components/phoneDetail";

export const Row = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

export const Main = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.1875rem;
`;

export const Title = styled(Paragraph)`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--foreground);
  overflow-wrap: anywhere;
`;

export const Line = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const Progress = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.1875rem;
`;

export const Track = styled(Box)`
  flex: 1 1 auto;
  min-width: 3.75rem;
  height: 0.25rem;
  overflow: hidden;
  border-radius: 0.125rem;
  background-color: var(--muted);
`;

export const Fill = styled(Box).attrs<{ $width: string }>((p) => ({ style: { "--width": p.$width } }))<{ $width: string }>`
  width: var(--width);
  height: 100%;
  border-radius: 0.125rem;
  background-color: var(--primary);
`;

export const Count = styled(Text)`
  flex: none;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

/** The outstanding amount over its due badge. */
export const Side = styled(Box)`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3125rem;
  text-align: right;
`;

export const Amount = styled(Text)`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: var(--foreground);
`;
