"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { media } from "@ui/tokens/media";
import { Button } from "@ui/components/button";
import { Heading, Paragraph, Text } from "@ui/components/text";

/** The colour each paper state takes, in the bar, the term line and its words. */
const STRONG = {
  ok: "var(--success)",
  due: "var(--warning)",
  expired: "var(--destructive)",
  missing: "color-mix(in oklab, var(--muted-foreground) 35%, var(--card))",
  undated: "var(--border)",
} as const;
type State = keyof typeof STRONG;

const WORDS: Record<State, string> = {
  ok: "var(--success-subtle-foreground)",
  due: "var(--warning-subtle-foreground)",
  expired: "var(--destructive)",
  missing: "var(--muted-foreground)",
  undated: "var(--muted-foreground)",
};

const card = css`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

export const SummaryCard = styled(Box)`
  ${card}
`;

export const SummaryHead = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const SummaryTitle = styled(Heading)`
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 700;
`;

export const SummaryCount = styled(Text)`
  font-size: var(--m-text-secondary);
  color: var(--muted-foreground);
`;

/** Six short bars, one per paper. */
export const Segments = styled(Box)`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.25rem;
`;

export const Segment = styled(Box)<{ $state: State }>`
  height: 0.375rem;
  border-radius: var(--m-radius-pill);
  background-color: ${({ $state }) => STRONG[$state]};
`;

export const Legend = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const LegendItem = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
`;

export const Dot = styled(Text)<{ $state: State }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: ${({ $state }) => STRONG[$state]};
`;

/** "With an end date", "Other papers": a quiet heading between the cards. */
export const Section = styled(Paragraph)`
  margin: 0.5rem 0.25rem -0.375rem;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const DatedCard = styled(Box)<{ $state: State }>`
  ${card}
  ${({ $state }) =>
    $state === "due" || $state === "expired"
      ? css`
          box-shadow: inset 0 0 0 1px color-mix(in oklab, ${STRONG[$state]} 60%, transparent), var(--m-card-shadow);
        `
      : ""}
`;

export const DatedHead = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

export const DatedIcon = styled(Box)<{ $state: State }>`
  display: flex;
  flex: none;
  width: var(--m-icon-tile);
  height: var(--m-icon-tile);
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-icon);
  color: ${({ $state }) => ($state === "missing" || $state === "undated" ? "var(--muted-foreground)" : STRONG[$state])};
  background-color: ${({ $state }) =>
    $state === "missing" || $state === "undated" ? "var(--muted)" : `color-mix(in oklab, ${STRONG[$state]} 14%, var(--card))`};
`;

export const DatedName = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
`;

export const FileName = styled(Text)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const Dates = styled(Box)`
  display: flex;
  justify-content: space-between;
  gap: 1rem;

  & > * {
    display: flex;
    flex-direction: column;
  }
  & > :last-child {
    align-items: flex-end;
    text-align: right;
  }
`;

export const DateLabel = styled(Text)`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted-foreground);
`;

export const DateValue = styled(Text)`
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

/** How much of the term has gone by. */
export const Term = styled(Box)`
  height: 0.375rem;
  overflow: hidden;
  border-radius: var(--m-radius-pill);
  background-color: var(--muted);
`;

export const TermFill = styled(Box)<{ $state: State; $used: number }>`
  --used: ${({ $used }) => `${Math.round($used * 1000) / 10}%`};
  width: var(--used);
  height: 100%;
  border-radius: inherit;
  background-color: ${({ $state }) => STRONG[$state]};
`;

export const Left = styled(Text)<{ $state: State }>`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  font-weight: 700;
  color: ${({ $state }) => WORDS[$state]};
`;

export const Actions = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  /* View and Renew on the left; Download and ⋯ together on the right. */
  & > a {
    margin-left: auto;
  }
  & > button {
    gap: 0.375rem;
  }
  /* The narrowest phones keep all four on one line: View drops its eye. */
  ${media.smallPhone} {
    & > button:first-child svg {
      display: none;
    }
  }
`;

export const MoreButton = styled(Button)`
  flex: none;
  border-radius: 50%;
`;

export const OtherCard = styled(Box)`
  overflow: hidden;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

export const Foot = styled(Paragraph)`
  margin: 0 0.25rem;
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;
