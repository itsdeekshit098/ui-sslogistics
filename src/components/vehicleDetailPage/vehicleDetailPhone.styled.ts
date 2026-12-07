"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";

/** The Papers card: a heading with the count, then one row per paper. */
export const PapersHead = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
`;

export const PapersTitle = styled(Heading)`
  font-size: 1rem;
  font-weight: 600;
`;

export const Count = styled(Paragraph)`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

export const Rows = styled(Box)`
  display: flex;
  flex-direction: column;

  & > * + * {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--border);
  }
`;

export const Empty = styled(Paragraph)`
  padding: 0.75rem 0;
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;

/** A row that opens its record: the row's own look, no link colour or underline. */
export const RowLink = styled(Link)`
  display: block;
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
`;
