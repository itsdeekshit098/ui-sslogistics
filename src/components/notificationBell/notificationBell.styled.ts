"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Text } from "@ui/components/text";

export const Box2 = styled(Box)`
  position: relative;
`;

export const Row = styled(Button)<{ $variantGhost?: boolean; $variantGlass?: boolean }>`
  position: relative;
  display: flex;
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    height: 2.25rem;
  `}
  ${(p) => (p.$variantGhost || p.$variantGlass) && css`
    height: 2.5rem;
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    width: 2.25rem;
  `}
  ${(p) => (p.$variantGhost || p.$variantGlass) && css`
    width: 2.5rem;
  `}
  cursor: pointer;
  align-items: center;
  justify-content: center;
  ${(p) => (p.$variantGhost) && css`
    border-radius: calc(infinity * 1px);
  `}
  ${(p) => (!p.$variantGhost) && css`
    border-radius: var(--radius);
    border-style: var(--tw-border-style);
    border-width: 1px;
  `}
  ${(p) => (p.$variantGhost) && css`
    border-style: var(--tw-border-style);
    border-width: 0px;
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    border-color: var(--border);
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    border-color: transparent;
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    background-color: var(--muted);
  `}
  ${(p) => (p.$variantGhost) && css`
    background-color: transparent;
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    background-color: rgb(255 255 255 / 0.1);
  `}
  padding: 0rem;
  ${(p) => (p.$variantGhost) && css`
    color: var(--foreground);
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    color: #fff;
  `}
  ${(p) => (p.$variantGhost || p.$variantGlass) && css`
    --tw-shadow: 0 0 #0000;
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    --tw-backdrop-blur: blur(12px);
    -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
    backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    transition-property: all;
    transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
    transition-duration: var(--tw-duration, 150ms);
  `}
  ${(p) => (p.$variantGhost) && css`
    transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
    transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
    transition-duration: var(--tw-duration, 150ms);
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    transition-property: transform, translate, scale, rotate;
    transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
    transition-duration: var(--tw-duration, 150ms);
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--accent);
      }
    }
  `}
  ${(p) => (p.$variantGhost) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--muted);
      }
    }
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    &:hover {
      @media (hover: hover) {
        background-color: color-mix(in srgb, #fff 20%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, #fff 20%, transparent);
        }
      }
    }
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    &:hover {
      @media (hover: hover) {
        color: var(--foreground);
      }
    }
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    &:hover {
      @media (hover: hover) {
        color: #fff;
      }
    }
  `}
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  ${(p) => (!p.$variantGlass || p.$variantGhost) && css`
    &:focus-visible {
      --tw-ring-color: var(--ring);
    }
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    &:focus-visible {
      --tw-ring-color: color-mix(in srgb, #fff 60%, transparent);
      @supports (color: color-mix(in lab, red, red)) {
        --tw-ring-color: color-mix(in oklab, #fff 60%, transparent);
      }
    }
  `}
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    &:active {
      --tw-scale-x: 95%;
      --tw-scale-y: 95%;
      --tw-scale-z: 95%;
      scale: var(--tw-scale-x) var(--tw-scale-y);
    }
  `}
  ${(p) => (p.$variantGhost) && css`
    &:active {
      background-color: var(--muted);
    }
  `}
`;

export const Row3 = styled(Text)<{ $variantGlass?: boolean }>`
  position: absolute;
  ${(p) => (p.$variantGlass) && css`
    top: -0.25rem;
  `}
  ${(p) => (!p.$variantGlass) && css`
    top: 0.125rem;
  `}
  ${(p) => (p.$variantGlass) && css`
    right: -0.25rem;
  `}
  ${(p) => (!p.$variantGlass) && css`
    right: 0.125rem;
  `}
  display: flex;
  height: 1rem;
  min-width: 1rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  border-style: var(--tw-border-style);
  border-width: 1.5px;
  border-color: var(--card);
  background-color: var(--destructive);
  padding-inline: 0.25rem;
  font-size: 0.5625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--destructive-foreground);
`;
