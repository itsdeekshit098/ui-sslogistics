"use client";

import styled from "styled-components";
import { Card } from "@ui/components/card";
import { Box } from "@ui/components/box";

export const SkeletonCard = styled(Card)`
  max-width: 42rem;
`;

export const SkeletonLines = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;
