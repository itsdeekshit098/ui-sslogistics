"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { phone } from "@ui/tokens/tokens";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
`;

/** The dot on an unread notification. */
export const UnreadDot = styled(Text)`
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${phone.radiusPill};
  background-color: var(--m-unread);
`;
