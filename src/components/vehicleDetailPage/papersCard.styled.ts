"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading, Text } from "@ui/components/text";
import { ListRow } from "@ui/mobile/listRow";
import { phone } from "@ui/tokens/tokens";
import type { PaperState } from "@/lib/datedPapers";

const WORDS: Record<PaperState, string> = {
  expired: "var(--destructive-subtle-foreground)",
  due: "var(--warning-subtle-foreground)",
  missing: "var(--foreground)",
  ok: "var(--success-subtle-foreground)",
};

export const Card = styled(Box)`
  display: flex;
  flex-direction: column;
  padding: ${phone.gap} 0 ${phone.gapSm};
  border-radius: var(--m-radius-card);
  background-color: var(--card);
  box-shadow: var(--m-card-shadow);
`;

export const Head = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${phone.gapSm};
  padding: 0 ${phone.gapLg};
`;

export const Title = styled(Heading)`
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 700;
`;

/** The counts and the bar under them. */
export const Summary = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapSm};
  padding: ${phone.gapSm} ${phone.gapLg};
`;

export const Counts = styled(Text)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const Count = styled(Text)<{ $state: PaperState }>`
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $state }) => WORDS[$state]};
`;

/** "Ends in 5 days" and the date: side by side, or one under the other where they don't fit. */
export const When = styled(Text)<{ $state: PaperState }>`
  display: flex;
  flex-wrap: wrap;
  column-gap: ${phone.gapSm};

  & > :last-child {
    white-space: nowrap;
  }
  & > :first-child {
    font-weight: 600;
    color: ${({ $state }) => WORDS[$state]};
  }
`;

/** A line across the card, level with its words. */
const line = css`
  content: "";
  position: absolute;
  top: 0;
  right: ${phone.gapLg};
  left: ${phone.gapLg};
  height: 1px;
  background-color: var(--border);
`;

/** A paper's row, its Renew on the card's own edge. */
export const PaperRow = styled(ListRow)`
  padding-right: ${phone.gapLg};

  & + &::before {
    ${line}
  }
`;

/** The missing papers, with a line above when there are rows above. */
export const AddBlock = styled(Box)<{ $ruled: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${phone.gapSm};
  padding: ${phone.gap} ${phone.gapLg};

  &::before {
    ${({ $ruled }) => $ruled && line}
  }
`;

export const AddHint = styled(Text)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const AddButtons = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: ${phone.gapSm};
`;

export const AddButton = styled(Button)`
  height: auto;
  min-height: ${phone.tap};
  gap: calc(${phone.gapSm} * 0.75);
  padding: 0 ${phone.gap};
  border: 1px dashed color-mix(in oklab, var(--primary-text) 45%, var(--card));
  border-radius: var(--m-radius-control);
  background-color: transparent;
  font-size: var(--m-text-body);
  line-height: var(--m-leading-body);
  font-weight: 600;
  color: var(--primary-text);
`;

const fineLine = css`
  position: relative;

  &::before {
    ${line}
  }
  display: flex;
  width: 100%;
  min-height: calc(${phone.tap} + 0.25rem);
  align-items: center;
  gap: ${phone.gapSm};
  padding: ${phone.gapSm} ${phone.gapLg};
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
  text-align: left;

  & > svg {
    flex: none;
  }
  & > svg:first-child {
    color: var(--success-subtle-foreground);
  }
`;

export const FineLine = styled(Box)`
  ${fineLine}
`;

export const FineButton = styled(ButtonBase)`
  ${fineLine}
`;

export const FineWords = styled(Text)`
  min-width: 0;
  flex: 1;
  font-variant-numeric: tabular-nums;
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
