"use client";

import Link from "next/link";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Text } from "@ui/components/text";
import type { PaperState } from "@/lib/datedPapers";

export const DeskPage = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const Columns = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.25rem;
  @media (width < 64rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Column = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
`;

export const Quiet = styled(Text)`
  color: var(--muted-foreground);
`;

export const MoreLink = styled(Link)`
  font-weight: 600;
  color: var(--d-selected-foreground);
  &:hover {
    text-decoration: underline;
  }
`;

export const PaperBar = styled(Box)`
  display: flex;
  gap: 0.25rem;
  margin-block: 0.75rem;
`;

const PART: Record<PaperState, string> = {
  ok: "var(--success)",
  due: "var(--warning)",
  expired: "var(--destructive)",
  missing: "var(--border)",
};

export const BarPart = styled(Text)<{ $state: PaperState }>`
  flex: 1;
  height: 0.5rem;
  border-radius: 0.25rem;
  background-color: ${(p) => PART[p.$state]};
`;

export const RowLine = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-block: 0.75rem;
  border-top: 1px solid var(--d-line-soft);
  & > :first-child {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  &:first-child {
    border-top: 0;
    padding-top: 0;
  }
  &:last-child {
    padding-bottom: 0;
  }
`;

export const When = styled(Text)`
  white-space: nowrap;
  color: var(--muted-foreground);
`;

export const Missing = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-block: 0.875rem;
  border-top: 1px solid var(--d-line-soft);
`;

export const PlainName = styled(Text)`
  font-weight: 600;
`;

export const MissingButtons = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const NextLine = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--d-line-soft);
`;

export const SeeAll = styled(Button)`
  margin-left: auto;
  padding-inline: 0;
`;
