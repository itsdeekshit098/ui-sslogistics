"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

/** A plate and the date beside it, on one line, inside a `ListRow` line. */
export const Inline = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  font-size: var(--m-text-secondary);
  color: var(--muted-foreground);
`;

/** Words for a screen reader only: what the eye already sees another way. */
export const SpokenOnly = styled(Text)`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
