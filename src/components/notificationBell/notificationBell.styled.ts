"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Text, Paragraph } from "@ui/components/text";
import { ButtonBase } from "@ui/components/buttonBase";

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
    border-color: color-mix(in srgb, #fff 20%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, #fff 20%, transparent);
    }
  `}
  ${(p) => (!p.$variantGhost && !p.$variantGlass) && css`
    background-color: var(--muted);
  `}
  ${(p) => (p.$variantGhost) && css`
    background-color: transparent;
  `}
  ${(p) => (!p.$variantGhost && p.$variantGlass) && css`
    background-color: color-mix(in srgb, #fff 15%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, #fff 15%, transparent);
    }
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

export const Row2 = styled(Text)`
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  display: flex;
  height: 1rem;
  min-width: 1rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  background-color: var(--destructive);
  padding-inline: 0.25rem;
  font-size: 0.625rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--destructive-foreground);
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

export const Pressable = styled(ButtonBase)`
  position: fixed;
  inset: 0rem;
  z-index: 9998;
  cursor: default;
  appearance: none;
  border-style: var(--tw-border-style);
  border-width: 0px;
  background-color: transparent;
  padding: 0rem;
`;

export const Box3 = styled(Box)`
  position: absolute;
  top: 100%;
  right: 0rem;
  z-index: 9999;
  padding-top: 0.5rem;
  --tw-duration: 100ms;
  transition-duration: 100ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
  --tw-enter-scale: 0.95;
  @media (width < 48rem) {
    position: fixed;
  }
  @media (width < 48rem) {
    inset-inline: 0.75rem;
  }
  @media (width < 48rem) {
    top: calc(3.5rem + env(safe-area-inset-top));
  }
`;

export const Box4 = styled(Box)`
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
  @media (width < 48rem) {
    display: none;
  }
`;

export const Stack = styled(Box)`
  position: relative;
  z-index: 20;
  display: flex;
  max-height: min(420px, 70dvh);
  width: 100%;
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
  @media (width >= 48rem) {
    width: 340px;
  }
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-inline: 0.5rem;
  padding-block: 0.375rem;
`;

export const Text2 = styled(Text)`
  font-size: 0.6875rem;
  --tw-font-weight: 500;
  font-weight: 500;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
`;

export const Pressable2 = styled(ButtonBase)`
  border-radius: calc(var(--radius) - 2px);
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--primary);
  &:hover {
    @media (hover: hover) {
      text-decoration-line: underline;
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

export const Box5 = styled(Box)`
  margin-block: 0.125rem;
  height: 1px;
  width: 100%;
  background-color: var(--border);
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow-y: auto;
`;

export const Box6 = styled(Box)`
  padding-inline: 0.5rem;
  padding-block: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Pressable3 = styled(ButtonBase)<{ $notNReadAt?: boolean }>`
  border-radius: var(--radius);
  ${(p) => (p.$notNReadAt) && css`
    background-color: var(--muted);
  `}
  padding-inline: 0.5rem;
  padding-block: 0.5rem;
  text-align: left;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--accent);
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

export const Row5 = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
`;

export const Text3 = styled(Text)`
  margin-top: 0.375rem;
  height: 0.375rem;
  width: 0.375rem;
  flex-shrink: 0;
  border-radius: calc(infinity * 1px);
  background-color: var(--primary);
`;

export const Box7 = styled(Box)<{ $nReadAt?: boolean }>`
  min-width: 0rem;
  flex: 1;
  ${(p) => (p.$nReadAt) && css`
    padding-left: 0.875rem;
  `}
`;

export const Paragraph2 = styled(Paragraph)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Paragraph3 = styled(Paragraph)`
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.6875rem;
  color: var(--muted-foreground);
`;

/** On a phone: "Today" / "Earlier" over each group. */
export const PhoneGroup = styled(Paragraph)`
  padding: 0.5rem 0.5rem 0.25rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const PhoneItem = styled(ButtonBase)`
  display: block;
  width: 100%;
  padding: 0.625rem 0.5rem;
  border-radius: var(--radius);
  text-align: left;
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

export const UnreadDot = styled(Text)`
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background-color: var(--primary);
`;
