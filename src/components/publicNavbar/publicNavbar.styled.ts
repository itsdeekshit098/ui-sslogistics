"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import Image from "next/image";
import { MotionText } from "@ui/components/motion";
import { Text } from "@ui/components/text";

export const Row = styled(Box)`
  width: calc(100% - clamp(1rem, 2vw, 2.5rem));
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 3.25rem;
  padding: 0 0.75rem;
  border-radius: 0.5rem;
  background: var(--public-nav-bg);
  border: 1px solid var(--public-nav-border);
  box-shadow: var(--public-nav-shadow);
`;

export const Row2 = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  color: var(--foreground);
  text-decoration: none;
  min-width: 0;
`;

export const StyledImage = styled(Image)`
  /* Gives way on the narrowest phones, where the buttons need the room. */
  width: 200px;
  min-width: 0;
  height: auto;
  object-fit: contain;
`;

export const StyledMotionText = styled(MotionText)`
  position: absolute;
  bottom: 0.1rem;
  left: 50%;
  transform: translateX(-50%);
  width: 1.25rem;
  height: 2px;
  border-radius: 999px;
  background: var(--public-nav-active-accent);
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.6rem;
  flex-shrink: 0;
`;

export const StyledBox = styled(Box)`
  position: sticky;
  /* Below the navy strip behind the clock in the iPhone home-screen app. */
  top: env(safe-area-inset-top, 0px);
  z-index: 50;
  flex-shrink: 0;
  padding: 0.65rem 0;
  transition: background 0.3s ease;
  --public-nav-bg: var(--card);
  --public-nav-border: var(--border);
  --public-nav-shadow: none;
  --public-nav-brand: var(--foreground);
  --public-nav-divider: var(--border);
  --public-nav-link: var(--muted-foreground);
  --public-nav-link-hover: var(--foreground);
  --public-nav-link-hover-bg: var(--accent);
  --public-nav-active-accent: var(--primary);
`;

export const StyledBox2 = styled(Box)<{ $isCompactHeader?: boolean }>`
  ${(p) => (p.$isCompactHeader) && css`
    display: none;
  `}
  ${(p) => (!p.$isCompactHeader) && css`
    width: 1px;
    align-self: stretch;
    margin: 0.65rem 0.6rem;
    background: var(--public-nav-divider);
    flex-shrink: 0;
  `}
`;

export const Row4 = styled(Box)<{ $isCompactHeader?: boolean }>`
  ${(p) => (p.$isCompactHeader) && css`
    display: none;
  `}
  ${(p) => (!p.$isCompactHeader) && css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    flex: 1 1 auto;
  `}
`;

export const Row5 = styled(Link)<{ $isCompactHeader?: boolean }>`
  ${(p) => (p.$isCompactHeader) && css`
    min-height: 2.5rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0 1rem;
    border-radius: 0.5rem;
    color: var(--primary-foreground);
    background: var(--primary);
    border: 1px solid transparent;
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color var(--motion-fast) var(--motion-ease);
    width: 2.5rem;
    padding: 0;
  `}
  ${(p) => (!p.$isCompactHeader) && css`
    min-height: 2.5rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0 1rem;
    border-radius: 0.5rem;
    color: var(--primary-foreground);
    background: var(--primary);
    border: 1px solid transparent;
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color var(--motion-fast) var(--motion-ease);
  `}
`;

export const StyledText = styled(Text)<{ $isCompactHeader?: boolean }>`
  ${(p) => (p.$isCompactHeader) && css`
    display: none;
  `}
  ${(p) => (!p.$isCompactHeader) && css`
    display: inline;
  `}
`;

export const MotionLink = motion.create(Link);

export const Row6 = styled(MotionLink)<{ $isActiveInline?: boolean }>`
  ${(p) => (p.$isActiveInline) && css`
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.58rem 0.82rem;
    border-radius: 0.6rem;
    color: var(--public-nav-link);
    font-size: 0.86rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: color 0.2s ease, background 0.2s ease;
    color: var(--public-nav-active-accent);
  `}
  ${(p) => (!p.$isActiveInline) && css`
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.58rem 0.82rem;
    border-radius: 0.6rem;
    color: var(--public-nav-link);
    font-size: 0.86rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: color 0.2s ease, background 0.2s ease;
  `}
`;
