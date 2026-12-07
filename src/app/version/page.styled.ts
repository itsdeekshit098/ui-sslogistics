"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";

export const Page = styled(Box)`
  min-height: 100%;
  margin-inline: auto;
  max-width: 32rem;
  padding: calc(2rem + env(safe-area-inset-top, 0px)) 1rem 2rem;
`;

export const BackLink = styled(Link)`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--muted-foreground);
  &:hover {
    color: var(--foreground);
  }
`;

export const Card = styled(Box)`
  margin-top: 1rem;
  padding: 1.25rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--card);
`;

export const Title = styled(Heading)`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const VersionText = styled(Paragraph)`
  margin: 0.25rem 0 1rem;
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--foreground);
`;

export const Row = styled(Box)`
  display: flex;
  gap: 1rem;
  padding-block: 0.625rem;
  border-top: 1px solid var(--border);
`;

export const Label = styled(Text)`
  flex: 0 0 6.5rem;
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;

export const Value = styled(Text)`
  min-width: 0;
  font-size: 0.875rem;
  color: var(--foreground);
  overflow-wrap: anywhere;
`;

export const Help = styled(Paragraph)`
  margin-top: 1rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--muted-foreground);
`;
