"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import Link from "next/link";
import { Text } from "@ui/components/text";
import { LockIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import Image from "next/image";

export const Box2 = styled(Box)<{ $collapsedIsMobile?: boolean }>`
  position: relative;
  ${(p) => (!p.$collapsedIsMobile) && css`
    width: 18rem;
  `}
  ${(p) => (p.$collapsedIsMobile) && css`
    width: 68px;
  `}
  flex-shrink: 0;
  border-right-style: var(--tw-border-style);
  border-right-width: 1px;
  border-color: var(--sidebar-border);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--sidebar-border) 50%, transparent);
  }
  background-color: var(--sidebar-background);
  color: var(--sidebar-text);
  ${(p) => (!p.$collapsedIsMobile) && css`
    @media (width >= 48rem) {
      width: 16rem;
    }
  `}
`;

export const Stack = styled(Box)`
  display: flex;
  height: 100%;
  max-height: 100vh;
  width: 100%;
  flex-direction: column;
`;

export const Row = styled(Box)<{ $collapsedIsMobile?: boolean }>`
  display: flex;
  align-items: center;
  ${(p) => (p.$collapsedIsMobile) && css`
    justify-content: center;
    padding-inline: 0rem;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    padding-inline: 1.25rem;
  `}
  padding-block: 0.75rem;
`;

export const SidebarLogoLink = styled(Link)`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;

export const Box3 = styled(Box)`
  width: 100%;
  flex: 1;
  overflow-y: auto;
  padding-top: 0.5rem;
  padding-bottom: 0.75rem;
`;

export const Stack2 = styled(Box)<{ $collapsedIsMobile?: boolean }>`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 0.25rem;
  ${(p) => (p.$collapsedIsMobile) && css`
    padding-inline: 0.5rem;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    padding-inline: 0.75rem;
  `}
`;

export const Box4 = styled(Box)<{ $collapsedIsMobile?: boolean }>`
  ${(p) => (p.$collapsedIsMobile) && css`
    margin-inline: auto;
  `}
  height: 2.25rem;
  ${(p) => (p.$collapsedIsMobile) && css`
    width: 2.25rem;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    width: 100%;
  `}
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  border-radius: var(--radius);
  background-color: var(--sidebar-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--sidebar-foreground) 10%, transparent);
  }
`;

export const Box5 = styled(Box)`
  margin-block: 0.5rem;
  height: 1px;
  background-color: var(--sidebar-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--sidebar-foreground) 10%, transparent);
  }
`;

export const Box6 = styled(Box)<{ $sectionIndex?: boolean }>`
  ${(p) => (p.$sectionIndex) && css`
    margin-top: 1rem;
  `}
  padding-inline: 0.75rem;
  padding-bottom: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--sidebar-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--sidebar-foreground) 50%, transparent);
  }
`;

export const Row2 = styled(Link)<{ $collapsedIsMobile?: boolean; $isActive?: boolean }>`
  display: flex;
  width: 100%;
  align-items: center;
  ${(p) => (p.$collapsedIsMobile) && css`
    justify-content: center;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    gap: 0.75rem;
  `}
  border-radius: var(--radius);
  ${(p) => (p.$isActive) && css`
    background-color: var(--sidebar-active);
  `}
  ${(p) => (p.$collapsedIsMobile) && css`
    padding-inline: 0.5rem;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    padding-inline: 0.75rem;
  `}
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  ${(p) => (!p.$isActive) && css`
    --tw-font-weight: 500;
    font-weight: 500;
  `}
  ${(p) => (p.$isActive) && css`
    --tw-font-weight: 600;
    font-weight: 600;
  `}
  color: var(--sidebar-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  ${(p) => (!p.$isActive) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--sidebar-border);
      }
    }
  `}
`;

export const Text2 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Row3 = styled(Box)<{ $collapsedIsMobile?: boolean }>`
  display: flex;
  width: 100%;
  cursor: not-allowed;
  align-items: center;
  ${(p) => (p.$collapsedIsMobile) && css`
    justify-content: center;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    gap: 0.75rem;
  `}
  border-radius: var(--radius);
  ${(p) => (p.$collapsedIsMobile) && css`
    padding-inline: 0.5rem;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    padding-inline: 0.75rem;
  `}
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--sidebar-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--sidebar-foreground) 40%, transparent);
  }
`;

export const StyledLockIcon = styled(LockIcon)`
  margin-left: auto;
  flex-shrink: 0;
  opacity: 50%;
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Box7 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--sidebar-border);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--sidebar-border) 50%, transparent);
  }
  padding: 0.75rem;
`;

export const Row4 = styled(Box)`
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: var(--radius);
  background-color: var(--sidebar-border);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--sidebar-border) 50%, transparent);
  }
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
`;

export const Text4 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--sidebar-muted);
`;

export const Row5 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: var(--radius);
  background-color: var(--sidebar-border);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--sidebar-border) 30%, transparent);
  }
  padding: 0.5rem;
`;

export const Row6 = styled(Box)`
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--sidebar-border);
  background-color: var(--sidebar-border);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--sidebar-border) 50%, transparent);
  }
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--sidebar-text);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
`;

export const Text5 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--sidebar-text);
`;

export const SidebarToggleBtn = styled(Button)`
  position: absolute;
  top: 3.5rem;
  right: 0rem;
  z-index: 50;
  display: flex;
  height: 1.75rem;
  width: 1.75rem;
  --tw-translate-x: calc(1/2 * 100%);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  cursor: pointer;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--sidebar-border);
  background-color: var(--sidebar-background);
  padding: 0rem;
  color: oklch(70.4% 0.04 256.788);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-ring-color: var(--background);
  transition-property: all;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--sidebar-border);
    }
  }
  &:hover {
    @media (hover: hover) {
      color: #fff;
    }
  }
`;

export const SidebarIcon = styled.svg`
  flex-shrink: 0;
  color: var(--sidebar-foreground);
`;

export const StyledBox2 = styled(Box2)`
  transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1);
`;

export const StyledImage = styled(Image)<{ $collapsedIsMobile?: boolean }>`
  display: block;
  ${(p) => (p.$collapsedIsMobile) && css`
    width: 44px;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    width: 180px;
  `}
  ${(p) => (p.$collapsedIsMobile) && css`
    height: 44px;
  `}
  ${(p) => (!p.$collapsedIsMobile) && css`
    height: 33px;
  `}
  object-fit: contain;
  flex-shrink: 0;
`;
