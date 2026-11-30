"use client";

import styled, { css, type RuleSet } from "styled-components";
import { Heading, Text, Paragraph } from "@ui/components/text";
import { LockIcon, CheckCircleIcon, ChevronRightIcon } from "@ui/icons";
import { Box } from "@ui/components/box";
import Link from "next/link";
import { ButtonBase } from "@ui/components/buttonBase";

export const Row = styled(Heading)`
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-inline: 0.25rem;
  font-size: 15px;
  --tw-font-weight: 700;
  font-weight: 700;
  color: var(--foreground);
`;

export const Text2 = styled(Text)`
  height: 1rem;
  width: 0.25rem;
  border-radius: calc(var(--radius) - 2px);
  background-color: var(--primary);
`;

export const Text3 = styled(Text).attrs<{ $accent: string }>((p) => ({ style: { "--accent": p.$accent } }))<{ $accent: string; $disabled?: boolean }>`
  position: absolute;
  inset-inline: 0rem;
  top: 0rem;
  height: 3px;
  background: ${(p) =>
    p.$disabled
      ? "var(--border)"
      : "linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 25%, transparent))"};
`;

export const Row2 = styled(Text)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Row3 = styled(Text)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.25rem;
  border-radius: calc(infinity * 1px);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  padding-inline: 7px;
  padding-block: 3px;
  font-size: 9px;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const StyledLockIcon = styled(LockIcon)`
  flex-shrink: 0;
`;

export const Text4 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Text5 = styled(Text)<{ $disabled?: boolean }>`
  margin-top: 0.75rem;
  display: block;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 700;
  font-weight: 700;
  ${(p) => (!p.$disabled) && css`
    color: var(--foreground);
  `}
  ${(p) => (p.$disabled) && css`
    color: var(--muted-foreground);
  `}
`;

export const Text6 = styled(Text)`
  margin-top: 0.25rem;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: 11px;
  --tw-leading: 1.3;
  line-height: 1.3;
  color: var(--muted-foreground);
`;

export const Box2 = styled(Box)`
  position: relative;
  display: block;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--m-radius-tile);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1rem;
  padding-top: 18px;
  padding-bottom: 0.875rem;
  opacity: 55%;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
`;

export const StyledLink = styled(Link)`
  position: relative;
  display: block;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--m-radius-tile);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1rem;
  padding-top: 18px;
  padding-bottom: 0.875rem;
  transition-property: transform, translate, scale, rotate;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
  &:active {
    scale: 0.98;
  }
`;

export const MobileDashboard2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 48rem) {
    display: none;
  }
`;

export const Box3 = styled(Box)`
  position: relative;
  margin-inline: -1rem;
  margin-top: -1rem;
  overflow: hidden;
  border-bottom-right-radius: 28px;
  border-bottom-left-radius: 28px;
  padding-inline: 1.25rem;
  padding-top: calc(env(safe-area-inset-top) + 0.5rem);
  padding-bottom: 22px;
  color: #fff;
`;

export const Text7 = styled(Text)`
  pointer-events: none;
  position: absolute;
  top: -60px;
  right: -2.5rem;
  height: 180px;
  width: 180px;
  border-radius: calc(infinity * 1px);
  background-color: color-mix(in srgb, #fff 10%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 10%, transparent);
  }
`;

export const Text8 = styled(Text)`
  pointer-events: none;
  position: absolute;
  bottom: -50px;
  left: -30px;
  height: 140px;
  width: 140px;
  border-radius: calc(infinity * 1px);
  background-color: color-mix(in srgb, #fff 8%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, #fff 8%, transparent);
  }
`;

export const Row4 = styled(Box)`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const AdminMobileAvatarBtn = styled(ButtonBase)`
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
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
  color: #fff;
  --tw-backdrop-blur: blur(12px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  transition-property: transform, translate, scale, rotate;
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
    --tw-scale-x: 95%;
    --tw-scale-y: 95%;
    --tw-scale-z: 95%;
    scale: var(--tw-scale-x) var(--tw-scale-y);
  }
`;

export const Row5 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const Row6 = styled(Text)`
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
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
  font-size: 13px;
  --tw-font-weight: 700;
  font-weight: 700;
  color: #fff;
  --tw-backdrop-blur: blur(12px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
`;

export const Paragraph2 = styled(Paragraph)`
  position: relative;
  margin-top: 22px;
  font-size: 13px;
  --tw-font-weight: 500;
  font-weight: 500;
  color: color-mix(in srgb, #fff 75%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, #fff 75%, transparent);
  }
`;

export const Heading2 = styled(Heading)`
  position: relative;
  margin-top: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1.25rem;
  line-height: var(--tw-leading, calc(1.75 / 1.25));
  --tw-font-weight: 700;
  font-weight: 700;
`;

export const Text9 = styled(Text)`
  position: relative;
  margin-top: 0.625rem;
  display: inline-block;
  border-radius: calc(infinity * 1px);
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
  padding-inline: 0.75rem;
  padding-block: 5px;
  font-size: 10.5px;
  --tw-font-weight: 700;
  font-weight: 700;
  --tw-tracking: 0.06em;
  letter-spacing: 0.06em;
  color: #fff;
  text-transform: uppercase;
  --tw-backdrop-blur: blur(12px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
`;

export const Row7 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: var(--m-radius-card);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  --tw-shadow: var(--m-card-shadow);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const StyledCheckCircleIcon = styled(CheckCircleIcon)`
  flex-shrink: 0;
  color: var(--success-subtle-foreground);
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-divide-y-reverse: 0;
    border-bottom-style: var(--tw-border-style);
    border-top-style: var(--tw-border-style);
    border-top-width: calc(1px * var(--tw-divide-y-reverse));
    border-bottom-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  }
  :where(& > :not(:last-child)) {
    border-color: var(--border);
  }
  overflow: hidden;
  border-radius: var(--m-radius-card);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  --tw-shadow: var(--m-card-shadow);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row8 = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:active {
    background-color: var(--muted);
  }
`;

export const Row9 = styled(Text)<{ $toneCritical?: boolean }>`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  ${(p) => (p.$toneCritical) && css`
    background-color: var(--destructive-subtle);
  `}
  ${(p) => (!p.$toneCritical) && css`
    background-color: var(--warning-subtle);
  `}
  ${(p) => (p.$toneCritical) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$toneCritical) && css`
    color: var(--warning-subtle-foreground);
  `}
`;

export const Text10 = styled(Text)`
  min-width: 0rem;
  flex: 1;
`;

export const Text11 = styled(Text)`
  display: block;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Text12 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledChevronRightIcon = styled(ChevronRightIcon)`
  flex-shrink: 0;
  color: var(--muted-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--muted-foreground) 60%, transparent);
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
`;

export const Text13 = styled(Text)`
  aspect-ratio: 1 / 1;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  border-radius: var(--m-radius-tile);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
`;

export const IconTile = styled(Text)<{ $disabled?: boolean; $tone: RuleSet<object> }>`
  display: flex;
  height: 2.75rem;
  width: 2.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  ${(p) => (p.$disabled ? css`background-color: var(--border);` : p.$tone)}
`;

export const ArrowTile = styled(Text)<{ $tone: RuleSet<object> }>`
  display: flex;
  height: 26px;
  width: 26px;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  ${(p) => p.$tone}
`;

export const TileIcon = styled.svg<{ $disabled?: boolean; $tone: RuleSet<object> }>`
  ${(p) => (p.$disabled ? css`color: var(--muted-foreground);` : p.$tone)}
`;

export const StyledBox3 = styled(Box3)`
  background: var(--m-hero-gradient);
`;

export const StyledBox2 = styled(Box2).attrs<{ $animationDuration: string | number }>((p) => ({ style: { "--animationDuration": p.$animationDuration } }))<{ $animationDuration: string | number }>`
  animation-duration: var(--animationDuration);
  animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1);
  --tw-enter-translate-y: 18px;
`;

export const StyledLink2 = styled(StyledLink).attrs<{ $animationDuration: string | number; $boxShadow: string | number }>((p) => ({ style: { "--animationDuration": p.$animationDuration, "--boxShadow": p.$boxShadow } }))<{ $animationDuration: string | number; $boxShadow: string | number }>`
  animation-duration: var(--animationDuration);
  animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1);
  --tw-enter-translate-y: 18px;
  box-shadow: var(--boxShadow);
`;
