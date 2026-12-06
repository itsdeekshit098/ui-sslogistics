"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading, Text } from "@ui/components/text";

export const Bar = styled(Box)<{ $detail: boolean }>`
  z-index: 35;
  display: flex;
  flex-shrink: 0;
  min-height: calc(3.5rem + env(safe-area-inset-top, 0px));
  align-items: center;
  gap: 0.25rem;
  padding: calc(env(safe-area-inset-top, 0px) + 0.375rem) 0.75rem 0.375rem 1rem;
  border-bottom: 1px solid var(--border);
  background-color: var(--m-appbar);

  ${(p) =>
    p.$detail &&
    css`
      padding-left: 0.125rem;
    `}
`;

export const Title = styled(Heading)`
  min-width: 0;
  flex: 1;
  font-size: 1.25rem;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.0125rem;
  color: var(--foreground);
`;

export const BackLabel = styled(Text)`
  min-width: 0;
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const BackButton = styled(ButtonBase)`
  display: flex;
  width: 2.75rem;
  height: 2.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  color: var(--foreground);
  &:active {
    background-color: var(--muted);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

/** Where the page's main action and any extra bar buttons are placed. */
export const Actions = styled(Box)<{ $hidden?: boolean }>`
  display: flex;
  /* Hidden, not removed: the next page's main action portals in here. */
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
  &:empty {
    display: none;
  }
`;
