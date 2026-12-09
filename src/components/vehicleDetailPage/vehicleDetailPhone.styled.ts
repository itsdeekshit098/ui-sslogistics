"use client";

import styled, { css } from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Button } from "@ui/components/button";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { phone } from "@ui/tokens/tokens";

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

/* v2 design: the head, the Papers grid and the tab switch. */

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

export const Card = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

export const CardHead = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const CardTitle = styled(Heading)`
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 700;
`;

export const ToFix = styled(Paragraph)<{ $none: boolean }>`
  font-size: var(--m-text-secondary);
  font-weight: 600;
  color: ${({ $none }) => ($none ? "var(--success-subtle-foreground)" : "var(--destructive)")};
`;

export const PaperGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
`;

const PAPER = {
  ok: css`
    border: 1px solid var(--border);
    background-color: var(--card);
  `,
  due: css`
    background-color: var(--warning-subtle);
    color: var(--warning-subtle-foreground);
  `,
  expired: css`
    background-color: var(--destructive-subtle);
    color: var(--destructive-subtle-foreground);
  `,
  missing: css`
    background-color: color-mix(in oklab, var(--primary) 12%, var(--card));
    color: var(--primary-text);
  `,
};

export const PaperTile = styled(ButtonBase)<{ $state: keyof typeof PAPER }>`
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: stretch;
  gap: 0.125rem;
  padding: 0.625rem;
  border-radius: var(--m-radius-control);
  text-align: left;
  color: var(--foreground);
  ${({ $state }) => PAPER[$state]}
  &:disabled {
    cursor: default;
  }
`;

export const PaperName = styled(Text)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem;
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 700;
  & > svg {
    flex: none;
  }
`;

export const PaperLine = styled(Text)<{ $state: keyof typeof PAPER }>`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  font-weight: ${({ $state }) => ($state === "ok" ? 500 : 600)};
  color: ${({ $state }) => ($state === "ok" ? "var(--muted-foreground)" : "inherit")};
`;

export const OkMark = styled(Text)`
  display: inline-flex;
  color: var(--success);
`;

/** "2 to fix" and "See all", side by side at the right of the Papers heading. */
export const CardLinks = styled(Box)`
  display: flex;
  align-items: baseline;
  gap: 1rem;
`;

/** A word link with a full finger-sized target: the padding is taken back by the margin, so it looks the same. */
export const SeeAll = styled(Button)`
  height: auto;
  min-height: ${phone.tap};
  padding: 0 ${phone.gapSm};
  margin: calc((${phone.tap} - 1.25rem) / -2) calc(${phone.gapSm} * -1);
  font-size: var(--m-text-secondary);
  font-weight: 600;
  text-decoration: none;
`;
