"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** The Add new rows: one white card on the sheet's page colour. */
export const SheetCard = styled(Box)`
  padding: 0.25rem 0.5rem;
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;
