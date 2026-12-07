"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

export const Wrap = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.25rem;
`;

/** Quiet, like the Flutter drawer's version line. */
export const VersionLink = styled(Link)`
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
`;

export const Newer = styled(Box)`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 0.5rem 0.5rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const NewerText = styled(Text)`
  font-size: 0.875rem;
  color: var(--foreground);
`;
