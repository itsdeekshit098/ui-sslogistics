"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading } from "@ui/components/text";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
  max-width: var(--page-max-width);
  margin-inline: auto;
`;

export const Cards = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width >= 64rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const Sections = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 1rem;
  @media (width >= 64rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Section = styled(Box)`
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--card);
  padding: 1rem;
`;

export const SectionHead = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  font-size: 0.8125rem;
`;

export const SectionTitle = styled(Heading)`
  font-size: 1rem;
  font-weight: 600;
`;

export const Item = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-block: 0.625rem;
  border-top: 1px solid var(--border);
  font-size: 0.875rem;
`;

export const Main = styled(Box)`
  min-width: 0;
  overflow-wrap: anywhere;
`;

export const Sub = styled(Box)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const Side = styled(Box)`
  flex-shrink: 0;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const Empty = styled(Box)`
  padding-block: 0.75rem;
  border-top: 1px solid var(--border);
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;
