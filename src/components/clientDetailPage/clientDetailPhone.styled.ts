"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** The entry's title and its signed amount on one line; the title wraps. */
export const TitleRow = styled(Box)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.625rem;
`;
