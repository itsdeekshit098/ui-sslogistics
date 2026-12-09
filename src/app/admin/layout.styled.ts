"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileTopBar } from "@/components/layout/mobileTopBar";
import { Button } from "@ui/components/button";
import { Text } from "@ui/components/text";

export const AdminBoot = styled(Box)`
  display: flex;
  height: 100dvh;
  width: 100%;
  align-items: center;
  justify-content: center;
  background-color: var(--background);
`;

export const Stack = styled(Box)`
  display: flex;
  height: 100dvh;
  width: 100%;
  flex-direction: column;
  overflow: hidden;
  background-color: var(--background);
  @media (width >= 48rem) {
    flex-direction: row;
  }
`;

export const StyledSidebar = styled(Sidebar)`
  display: none;
  height: 100dvh;
  border-right-style: var(--tw-border-style);
  border-right-width: 1px;
  border-color: var(--border);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--border) 50%, transparent);
  }
  @media (width >= 48rem) {
    display: block;
  }
`;

export const AdminLayout2 = styled(Box)`
  position: relative;
  display: flex;
  min-width: 0rem;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
`;

export const StyledMobileTopBar = styled(MobileTopBar)`
  @media (width >= 48rem) {
    display: none;
  }
`;

export const Row = styled(Box)`
  z-index: 30;
  display: none;
  height: 3.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1.5rem;
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width >= 48rem) {
    display: flex;
  }
`;

export const Box2 = styled(Box)`
  height: 1.5rem;
  width: 1px;
  background-color: var(--border);
`;

export const Box3 = styled(Box)`
  position: relative;
`;

export const Row2 = styled(Button)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background-color: var(--primary);
  padding: 0rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--primary-foreground);
  transition-property: all;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--primary);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--primary) 90%, transparent);
      }
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Box4 = styled(Box)`
  position: absolute;
  top: 100%;
  right: 0rem;
  z-index: 9999;
  padding-top: 0.5rem;
  --tw-duration: 100ms;
  transition-duration: 100ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: backwards;
  --tw-enter-opacity: 0;
  --tw-enter-scale: 0.95;
`;

export const Box5 = styled(Box)`
  position: absolute;
  top: 3px;
  right: 13px;
  z-index: 30;
  height: 0.625rem;
  width: 0.625rem;
  rotate: 45deg;
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
`;

export const Stack2 = styled(Box)`
  position: relative;
  z-index: 20;
  display: flex;
  min-width: 200px;
  flex-direction: column;
  gap: 0.25rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 0.5rem;
  color: var(--card-foreground);
  --tw-shadow: 0 25px 50px -12px var(--tw-shadow-color, rgb(0 0 0 / 0.25));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-drop-shadow-size: drop-shadow(0 1px 2px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.15)));
  --tw-drop-shadow: drop-shadow(0 1px 2px rgb(0 0 0 / 0.15));
  filter: var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,);
`;

export const Box6 = styled(Box)`
  padding-inline: 0.5rem;
  padding-block: 0.375rem;
`;

export const Text2 = styled(Text)`
  margin-bottom: 0.125rem;
  display: block;
  font-size: 0.6875rem;
  --tw-font-weight: 500;
  font-weight: 500;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
`;

export const Text3 = styled(Text)`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Box7 = styled(Box)`
  margin-block: 0.125rem;
  height: 1px;
  width: 100%;
  background-color: var(--border);
`;

export const AdminMain = styled(Box)<{ $pending?: boolean }>`
  flex: 1;
  overflow-y: auto;
  background-color: var(--background);
  /* Phones: the page gutter (16pt on an iPhone). */
  padding: var(--m-gutter);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  --tw-duration: 300ms;
  transition-duration: 300ms;
  @media (width >= 48rem) {
    padding: 1.5rem;
  }

  /* Phones, while a tapped page is on its way: the old page is hidden (kept
     mounted, in case the tap comes to nothing) and only the skeleton shows. */
  ${({ $pending }) =>
    $pending &&
    css`
      & > :not([data-pending-page]) {
        display: none;
      }
    `}
`;

/** Holds the skeleton shown while a tapped page is on its way (phones). */
export const PendingPage = styled.div``;
