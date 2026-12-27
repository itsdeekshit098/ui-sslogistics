"use client";

import styled from "styled-components";
import { Anchor } from "@ui/components/anchor";
import { Box } from "@ui/components/box";

/** The entry's title and its signed amount on one line; the title wraps. */
export const TitleRow = styled(Box)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.625rem;
`;

/** The client's name with the call button at the end of its line. */
export const HeadWithCall = styled(Box)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  & > :first-child {
    min-width: 0;
  }
`;

export const CallButton = styled(Anchor)`
  display: inline-flex;
  flex: none;
  width: var(--m-tap);
  height: var(--m-tap);
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--success-subtle);
  color: var(--success-subtle-foreground);
`;
