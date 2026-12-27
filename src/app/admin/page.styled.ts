"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** The phone's Home, with the page's own space under its last card. */
export const PhoneHome = styled(Box)`
  width: 100%;
  max-width: var(--page-max-width);
  margin-inline: auto;
  & > * {
    margin-block-end: 1.5rem;
  }
`;
