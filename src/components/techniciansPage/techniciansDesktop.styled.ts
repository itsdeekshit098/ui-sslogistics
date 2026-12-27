"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

export const PhoneCell = styled(Box)`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  white-space: nowrap;
`;

export const Tags = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
`;
