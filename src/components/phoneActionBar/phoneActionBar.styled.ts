"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

/**
 * Docked to the top edge of the bottom bar, full width. Fixed, not sticky:
 * the page reserves its height (see `--m-action-bar` in globals.css), so no
 * row can ever sit under it.
 */
export const Bar = styled(Box)`
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(var(--mobile-bottom-clearance, 0px) + var(--m-bottom-nav, 0px));
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-top: 1px solid var(--border);
  background-color: var(--card);
  padding: 0.625rem 0.75rem;
  box-shadow: 0 -6px 16px -8px rgb(0 0 0 / 0.18);
  animation: ss-enter 150ms both;
  --tw-enter-opacity: 0;
  --tw-enter-translate-y: 0.5rem;
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

/** What the bar is about, on the left: a short headline over a detail line. */
export const Summary = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
`;

export const Headline = styled(Text)`
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const Detail = styled(Text)`
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--muted-foreground);
`;

export const Problem = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.125rem;
  color: var(--destructive);
`;

export const Done = styled(Text)`
  display: flex;
  min-height: 2.5rem;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--success-subtle-foreground);
`;
