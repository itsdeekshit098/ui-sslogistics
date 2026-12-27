"use client";

import Link from "next/link";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const LateBox = styled(Box)`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.25rem;
  border: 1px solid color-mix(in srgb, ${color.destructive} 40%, transparent);
  border-radius: ${desktop.radiusCard};
  background-color: ${color.card};
  & > :first-child {
    flex: 1;
    min-width: 0;
  }
`;

export const Words = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

export const LateTitle = styled(Text)`
  color: ${color.destructiveSubtleForeground};
  font-weight: 600;
`;

export const Big = styled(Text)`
  font-size: 1.75rem;
  line-height: 2.25rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const WithSide = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 21.25rem;
  align-items: start;
  gap: 1.25rem;
  @media (width < 80rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const RowButtons = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const Strip = styled(Paragraph)`
  margin: 0;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
  color: ${color.mutedForeground};
  font-size: 0.8125rem;
`;

export const Note = styled(Paragraph)`
  margin: 0;
  color: ${color.mutedForeground};
  overflow-wrap: anywhere;
`;

export const Struck = styled(Text)<{ $off: boolean }>`
  ${(p) => p.$off && `color: ${color.mutedForeground}; text-decoration: line-through;`}
`;

export const TextLink = styled(Link)`
  color: ${desktop.selectedForeground};
  font-weight: 600;
  &:hover {
    text-decoration: underline;
  }
`;
