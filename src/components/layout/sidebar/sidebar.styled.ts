"use client";

import Image from "next/image";
import Link from "next/link";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text } from "@ui/components/text";
import { customScrollbar, desktopText } from "@ui/styles/mixins";
import { desktop, desktopType } from "@ui/tokens/tokens";

/* Navy in light and dark. Never drawn on a phone, which has the bottom bar. */
export const Root = styled(Box).attrs({ forwardedAs: "aside" })<{ $collapsed: boolean }>`
  position: relative;
  z-index: 40;
  display: none;
  width: ${({ $collapsed }) => ($collapsed ? "4.5rem" : "14.5rem")};
  height: 100dvh;
  flex-shrink: 0;
  background-color: var(--sidebar-background);
  color: var(--sidebar-text);
  transition: width 200ms cubic-bezier(0.4, 0, 0.2, 1);
  @media (width >= 48rem) {
    display: block;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/** A short window scrolls the menu, not the page. */
export const Scroll = styled(Box)`
  ${customScrollbar}
  display: flex;
  height: 100%;
  flex-direction: column;
  gap: 1rem;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 1rem 0.75rem 1.5rem;
`;

const focus = css`
  &:focus-visible {
    outline: 2px solid var(--sidebar-foreground);
    outline-offset: -2px;
  }
`;

export const Brand = styled(Link)<{ $collapsed: boolean }>`
  display: flex;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? "center" : "flex-start")};
  border-radius: ${desktop.radiusControl};
  ${focus}
`;

export const Logo = styled(Image)`
  width: 152px;
  height: 32px;
  margin-left: 0.5rem;
  object-fit: contain;
  object-position: left;
`;

export const LogoMark = styled(Image)`
  width: 40px;
  height: 40px;
  object-fit: contain;
`;

export const Nav = styled(Box).attrs({ forwardedAs: "nav" })`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
`;

export const Group = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const GroupName = styled(Text)`
  padding: 0 0.75rem 0.25rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--sidebar-muted);
`;

export const GroupLine = styled(Box)`
  height: 1px;
  margin: 0 0.5rem 0.5rem;
  background-color: var(--sidebar-line);
`;

export const ItemLink = styled(Link)<{ $collapsed: boolean; $active: boolean }>`
  position: relative;
  display: flex;
  /* A tooltip wraps the link when only icons show, so it can't stretch by itself. */
  width: ${({ $collapsed }) => ($collapsed ? "3rem" : "100%")};
  height: 2.25rem;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? "center" : "flex-start")};
  gap: 0.75rem;
  padding: ${({ $collapsed }) => ($collapsed ? "0" : "0 0.75rem")};
  border-radius: ${desktop.radiusControl};
  ${desktopText(desktopType.body)}
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  color: ${({ $active }) => ($active ? "var(--sidebar-foreground)" : "var(--sidebar-text)")};
  background-color: ${({ $active }) => ($active ? "var(--sidebar-active)" : "transparent")};
  ${focus}
  @media (hover: hover) {
    &:hover {
      ${({ $active }) => !$active && "background-color: var(--sidebar-border);"}
    }
  }
`;

export const ItemIcon = styled.svg`
  flex-shrink: 0;
`;

export const ItemName = styled(Text)`
  flex: 1;
  min-width: 0;
  white-space: nowrap;
`;

export const Count = styled(Text)<{ $collapsed: boolean }>`
  min-width: 1.375rem;
  padding: 0 0.375rem;
  border-radius: 10px;
  background-color: ${desktop.count};
  color: ${desktop.countForeground};
  font-size: 0.75rem;
  line-height: 1.25rem;
  font-weight: 600;
  text-align: center;
  ${({ $collapsed }) =>
    $collapsed &&
    css`
      position: absolute;
      top: -6px;
      right: -5px;
    `}
`;

export const ToggleButton = styled(ButtonBase)`
  position: absolute;
  top: 3.125rem;
  right: -15px;
  display: flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background-color: var(--sidebar-background);
  color: var(--sidebar-foreground);
  box-shadow: 0 0 0 2px var(--background);
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    &:hover {
      background-color: var(--sidebar-border);
    }
  }
`;
