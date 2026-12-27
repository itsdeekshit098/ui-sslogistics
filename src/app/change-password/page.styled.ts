"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading } from "@ui/components/text";

export const PageTitle = styled(Heading)`
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
  line-height: 1.75rem;
  font-weight: 700;
  @media (width >= 48rem) {
    font-size: 1.625rem;
    line-height: 2.125rem;
    font-weight: 600;
    letter-spacing: -0.5px;
  }
`;

export const SignOutRow = styled(Box)`
  margin-top: 1rem;
  text-align: center;
`;
