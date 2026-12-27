"use client";

import styled from "styled-components";
import { Text } from "@ui/components/text";

/** A mileage with its warning before it, on one line. */
export const Mileage = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;

  & > :last-child {
    font-weight: 600;
  }
`;

export const OneLine = styled(Text)`
  white-space: nowrap;
`;
