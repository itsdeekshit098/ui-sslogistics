"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** A plate and the date beside it, on one line, inside a `ListRow` line. */
export const Inline = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  font-size: var(--m-text-secondary);
  color: var(--muted-foreground);
`;
