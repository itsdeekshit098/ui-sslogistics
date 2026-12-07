"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Input } from "@ui/components/input";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Search = styled(Input)`
  background-color: var(--card);
`;
