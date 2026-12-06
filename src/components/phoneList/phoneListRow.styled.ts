"use client";

import styled, { css } from "styled-components";
import { Anchor } from "@ui/components/anchor";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";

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

/** The title and, opposite it, the amount; the title wraps beside the amount. */
export const Top = styled(Box)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Title = styled(Paragraph)`
  min-width: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--foreground);
  overflow-wrap: anywhere;
`;

export type LineTone = "muted" | "bad" | "warn" | "ok";

const lineTone: Record<LineTone, ReturnType<typeof css>> = {
  muted: css`
    color: var(--muted-foreground);
  `,
  bad: css`
    font-weight: 500;
    color: var(--destructive-subtle-foreground);
  `,
  warn: css`
    font-weight: 500;
    color: var(--warning-subtle-foreground);
  `,
  ok: css`
    color: var(--success-subtle-foreground);
  `,
};

export const Line = styled(Paragraph)<{ $tone: LineTone; $clamp?: boolean }>`
  font-size: 0.8125rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
  ${(p) => lineTone[p.$tone]}
  ${(p) =>
    p.$clamp &&
    css`
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    `}
`;

/** A plate and the date beside it, on one line. */
export const Inline = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

export const Side = styled(Box)`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3125rem;
  text-align: right;
`;

export const Amount = styled(Text)<{ $tone?: "ok" | "bad" }>`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  ${(p) => p.$tone === "ok" && "color: var(--success-subtle-foreground);"}
  ${(p) => p.$tone === "bad" && "color: var(--destructive-subtle-foreground);"}
`;

export const Aside = styled(Text)`
  flex: none;
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--muted-foreground);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
`;

/** The call button at the end of a row: its own 44px target, so tapping it never opens the row. */
export const Call = styled(Anchor)`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: -0.25rem -0.5rem -0.25rem 0;
  border-radius: var(--m-radius-control);
  color: var(--primary);
  -webkit-tap-highlight-color: transparent;

  &:active {
    background-color: var(--muted);
  }
`;
