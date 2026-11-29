"use client";

import styled, { css } from "styled-components";
import { Text } from "@ui/components/text";
import Image from "next/image";

export const Row = styled(Text)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #0f172a;
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-align: center;
  text-transform: uppercase;
`;

export const StyledImage = styled(Image).attrs<{ $transform: string | number }>((p) => ({ style: { "--transform": p.$transform } }))<{ $transform: string | number; $logoScale?: boolean }>`
  ${(p) => (p.$logoScale) && css`
    object-fit: contain;
    object-position: center;
    mix-blend-mode: multiply;
    transform: var(--transform);
  `}
  ${(p) => (!p.$logoScale) && css`
    object-fit: contain;
    object-position: center;
    mix-blend-mode: multiply;
  `}
`;
