"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { MobileTopBar } from "@/components/layout/mobileTopBar";

/** One calm screen while the page finds out who is signed in, or signs them out. */
export const AdminBoot = styled(Box)`
  display: flex;
  height: 100dvh;
  width: 100%;
  align-items: center;
  justify-content: center;
  background-color: var(--background);
`;

/* The first thing the page draws. On a phone it carries on from the picture
   the home-screen app opens with (scripts/make-launch-images.mjs): the same
   navy and the same logo in the same place, so opening looks like one step. */
export const LaunchBoot = styled(AdminBoot)`
  @media (width < 48rem) {
    --primary: #60a5fa;
    --muted-foreground: #a9b6d6;
    position: relative;
    background: #0f172a url("/icons/launch/logo.webp") center / 200px no-repeat;

    [data-ui="spinner"] {
      position: absolute;
      top: calc(50% + 72px);
    }
  }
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
