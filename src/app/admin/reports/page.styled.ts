"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph } from "@ui/components/text";

export const Box2 = styled(Box)`
  width: 100%;
  max-width: var(--page-max-width);
  margin-inline: auto;
`;

export const Heading2 = styled(Heading)`
  margin-bottom: 1rem;
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
  @media (width < 48rem) {
    display: none;
  }
  @media (width >= 48rem) {
    font-size: 1.875rem;
    line-height: var(--tw-leading, calc(2.25 / 1.875));
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;
