"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import Image from "next/image";
import Link from "next/link";
import { LockIcon, SunIcon, MoonIcon } from "@ui/icons";
import { ButtonBase } from "@ui/components/buttonBase";

export const Box2 = styled(Box)`
  position: fixed;
  inset: 0rem;
  z-index: 40;
  background-color: color-mix(in srgb, #000 50%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #000 50%, transparent);
  }
  --tw-duration: 200ms;
  transition-duration: 200ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
`;

export const AdminMobileMenu = styled(Box)`
  position: fixed;
  inset-block: 0rem;
  left: 0rem;
  z-index: 41;
  display: flex;
  width: 272px;
  max-width: 85vw;
  flex-direction: column;
  overflow: hidden;
  border-top-right-radius: var(--m-radius-sheet);
  border-bottom-right-radius: var(--m-radius-sheet);
  color: #fff;
  --tw-shadow: 0 25px 50px -12px var(--tw-shadow-color, rgb(0 0 0 / 0.25));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-duration: 300ms;
  transition-duration: 300ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-outline-style: none;
  outline-style: none;
  --tw-enter-translate-x: -100%;
`;

export const Text2 = styled(Text)`
  pointer-events: none;
  position: absolute;
  top: -50px;
  right: -60px;
  height: 10rem;
  width: 10rem;
  border-radius: calc(infinity * 1px);
  background-color: color-mix(in srgb, #fff 8%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 8%, transparent);
  }
`;

export const Text3 = styled(Text)`
  pointer-events: none;
  position: absolute;
  bottom: 120px;
  left: -50px;
  height: 130px;
  width: 130px;
  border-radius: calc(infinity * 1px);
  background-color: color-mix(in srgb, #fff 6%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 6%, transparent);
  }
`;

export const Stack = styled(Box)`
  position: relative;
  display: flex;
  min-height: 0rem;
  flex: 1;
  flex-direction: column;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-inline: 1.25rem;
  padding-block: 18px;
`;

export const StyledImage = styled(Image)`
  height: 38px;
  width: 38px;
  flex-shrink: 0;
  object-fit: contain;
`;

export const Box3 = styled(Box)`
  min-width: 0rem;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 1rem;
  line-height: var(--tw-leading, calc(1.5 / 1));
  --tw-leading: 1.25;
  line-height: 1.25;
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 11px;
  color: var(--m-drawer-text);
`;

export const Box4 = styled(Box)`
  height: 1px;
  background-color: color-mix(in srgb, #fff 8%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 8%, transparent);
  }
`;

export const Box5 = styled(Box)`
  min-height: 0rem;
  flex: 1;
  overflow-y: auto;
  padding-block: 0.625rem;
`;

export const Row2 = styled(Link)<{ $active?: boolean }>`
  margin-inline: 0.5rem;
  margin-block: 0.125rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 10px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (!p.$active) && css`
    border-color: transparent;
  `}
  ${(p) => (p.$active) && css`
    border-color: color-mix(in srgb, #fff 20%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, #fff 20%, transparent);
    }
    background-color: color-mix(in srgb, #fff 14.000000000000002%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, #fff 14.000000000000002%, transparent);
    }
  `}
  padding-inline: 0.75rem;
  padding-block: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  ${(p) => (p.$active) && css`
    --tw-font-weight: 600;
    font-weight: 600;
  `}
  ${(p) => (!p.$active) && css`
    color: var(--m-drawer-text);
  `}
  ${(p) => (p.$active) && css`
    color: #fff;
    --tw-backdrop-blur: blur(8px);
    -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
    backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  ${(p) => (!p.$active) && css`
    &:active {
      background-color: color-mix(in srgb, #fff 8%, transparent);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, #fff 8%, transparent);
      }
    }
  `}
`;

export const Text4 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Paragraph4 = styled(Paragraph)`
  margin-top: 0.75rem;
  margin-bottom: 0.25rem;
  padding-inline: 1.25rem;
  font-size: 10.5px;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0.08em;
  letter-spacing: 0.08em;
  color: color-mix(in srgb, #fff 40%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, #fff 40%, transparent);
  }
  text-transform: uppercase;
`;

export const Row3 = styled(Box)`
  margin-inline: 0.5rem;
  margin-block: 0.125rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 10px;
  padding-inline: 0.75rem;
  padding-block: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--m-drawer-text-muted);
`;

export const Text5 = styled(Text)`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const StyledLockIcon = styled(LockIcon)`
  flex-shrink: 0;
`;

export const Box6 = styled(Box)`
  padding: 1rem;
`;

export const Box7 = styled(Box)`
  border-radius: 14px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: color-mix(in srgb, #fff 14.000000000000002%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, #fff 14.000000000000002%, transparent);
  }
  background-color: color-mix(in srgb, #fff 8%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 8%, transparent);
  }
  padding: 0.75rem;
  --tw-backdrop-blur: blur(12px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const Row5 = styled(Text)`
  display: flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: color-mix(in srgb, #fff 20%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, #fff 20%, transparent);
  }
  background-color: color-mix(in srgb, #fff 15%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 15%, transparent);
  }
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Box8 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Paragraph5 = styled(Paragraph)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Paragraph6 = styled(Paragraph)`
  font-size: 10px;
  color: var(--m-drawer-text);
  text-transform: uppercase;
`;

export const MobileDrawerThemeToggle = styled(ButtonBase)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: color-mix(in srgb, #fff 20%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, #fff 20%, transparent);
  }
  background-color: color-mix(in srgb, #fff 10%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 10%, transparent);
  }
  color: var(--m-drawer-text);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: color-mix(in srgb, #fff 60%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      --tw-ring-color: color-mix(in oklab, #fff 60%, transparent);
    }
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  &:active {
    background-color: color-mix(in srgb, #fff 20%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, #fff 20%, transparent);
    }
  }
`;

export const StyledSunIcon = styled(SunIcon)`
  &:is(.dark *) {
    display: none;
  }
`;

export const StyledMoonIcon = styled(MoonIcon)`
  display: none;
  &:is(.dark *) {
    display: block;
  }
`;

export const Box9 = styled(Box)`
  margin-top: 0.375rem;
`;

export const DrawerIcon = styled.svg`
  flex-shrink: 0;
`;

export const StyledAdminMobileMenu = styled(AdminMobileMenu)`
  background: var(--m-drawer-gradient);
`;
