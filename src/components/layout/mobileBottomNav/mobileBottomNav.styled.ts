"use client";

import styled, { css } from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text } from "@ui/components/text";

/** Fixed to the bottom edge, above the page and below sheets and dialogs. */
export const Bar = styled(Box)`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: flex;
  min-height: calc(var(--m-bottom-nav) + env(safe-area-inset-bottom, 0px));
  padding: 0.375rem 0.25rem calc(env(safe-area-inset-bottom, 0px) + 0.375rem);
  background-color: var(--m-navy);
  &:is(.dark *) {
    border-top: 1px solid var(--border);
    background-color: #0b1428;
  }
`;

const tab = css<{ $current: boolean }>`
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-height: 3rem;
  border: 0;
  background: transparent;
  padding: 0;
  font: inherit;
  font-size: 0.6875rem;
  line-height: 1;
  font-weight: 500;
  color: #afbcd0;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: -2px;
    border-radius: 0.375rem;
  }

  ${(p) =>
    p.$current &&
    css`
      font-weight: 600;
      color: #ffffff;
    `}
`;

export const TabLink = styled(Link)<{ $current: boolean }>`
  ${tab}
`;

export const TabButton = styled(ButtonBase)<{ $current: boolean }>`
  ${tab}
`;

export const IconBox = styled(Text)<{ $current: boolean }>`
  display: flex;
  width: 2.875rem;
  height: 1.875rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;

  ${(p) =>
    p.$current &&
    css`
      background-color: #2563eb;
      color: #ffffff;
    `}
`;

/** The red count over a tab's icon. */
export const Count = styled(Text)`
  position: absolute;
  top: 0;
  left: calc(50% + 0.5rem);
  display: flex;
  min-width: 1.125rem;
  height: 1.125rem;
  align-items: center;
  justify-content: center;
  padding-inline: 0.3125rem;
  border: 2px solid var(--m-navy);
  border-radius: 0.25rem;
  background-color: var(--destructive);
  font-size: 0.6875rem;
  font-weight: 600;
  color: #ffffff;
`;
