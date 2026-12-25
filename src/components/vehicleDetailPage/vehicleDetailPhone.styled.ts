"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";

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

/* v2 design: the head. */

export const Plate = styled(Heading)`
  font-size: var(--m-text-title);
  line-height: var(--m-leading-title);
  font-weight: 800;
  letter-spacing: -0.01em;
`;

export const Spec = styled(Paragraph)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  color: var(--foreground);
`;

export const Owner = styled(Paragraph)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;
