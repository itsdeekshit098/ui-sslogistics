"use client";

import Link from "next/link";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Form } from "@ui/components/form";
import { Popover } from "@ui/components/popover";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { desktopText } from "@ui/styles/mixins";
import { color, desktop, desktopType } from "@ui/tokens/tokens";

const focus = css`
  &:focus-visible {
    outline: 2px solid ${color.ring};
    outline-offset: 2px;
  }
`;
const rowFocus = css`
  &:focus-visible {
    outline: 2px solid ${color.ring};
    outline-offset: -2px;
  }
`;
const rowHover = css`
  @media (hover: hover) {
    &:hover {
      background-color: ${color.muted};
    }
  }
`;

export const Bar = styled(Box).attrs({ forwardedAs: "header" })`
  position: relative;
  z-index: 30;
  display: none;
  height: 4rem;
  flex-shrink: 0;
  align-items: center;
  gap: 0.75rem;
  padding: 0 ${desktop.gutter};
  border-bottom: 1px solid ${color.border};
  background-color: ${color.card};
  @media (width >= 48rem) {
    display: flex;
  }
`;

export const Spacer = styled(Box)`
  flex: 1;
`;

/* ── Search ── */

export const SearchSlot = styled(Box)`
  position: relative;
  min-width: 0;
  flex: 0 1 440px;
`;

export const SearchButton = styled(ButtonBase)`
  display: flex;
  width: 100%;
  height: 2.5rem;
  align-items: center;
  gap: 0.625rem;
  padding: 0 0.75rem;
  border: 1px solid ${desktop.lineStrong};
  border-radius: ${desktop.radiusControl};
  background-color: ${desktop.field};
  color: ${color.mutedForeground};
  ${desktopText(desktopType.body)}
  cursor: pointer;
  ${focus}
`;

export const SearchWords = styled(Text)`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const KeyHint = styled(Text)`
  padding: 0 0.375rem;
  border: 1px solid ${color.border};
  border-radius: ${desktop.radiusTick};
  font-size: 0.75rem;
  line-height: 1.125rem;
`;

const popup = css`
  overflow: hidden;
  border: 1px solid ${color.border};
  border-radius: ${desktop.radiusCard};
  background-color: ${color.popover};
  color: ${color.popoverForeground};
  box-shadow: ${desktop.popupShadow};
`;

/** Opens over the search box, 8px from the top of the screen. */
export const SearchPopup = styled(Box)`
  ${popup}
  position: absolute;
  top: -5px;
  left: -8px;
  width: 560px;
  max-width: calc(100vw - 7rem);
`;

export const SearchForm = styled(Form)`
  display: flex;
  height: 3.25rem;
  align-items: center;
  gap: 0.625rem;
  padding: 0 0.5rem 0 1rem;
  border-bottom: 1px solid ${color.border};
  color: ${color.mutedForeground};
  &:has(input:focus-visible) {
    box-shadow: inset 0 -2px 0 ${color.ring};
  }
`;

export const SearchList = styled(Box)`
  padding: 0.5rem 0;
`;

export const SearchRow = styled(Link)`
  display: flex;
  min-height: 3rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  ${desktopText(desktopType.body)}
  ${rowHover}
  ${rowFocus}
`;

export const SearchLabel = styled(Text)`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Strong = styled(Text)`
  font-weight: 600;
`;

export const Quiet = styled(Text)`
  ${desktopText(desktopType.small)}
  white-space: nowrap;
  color: ${color.mutedForeground};
`;

/* ── Bell and account buttons ── */

export const BellButton = styled(ButtonBase)`
  position: relative;
  display: flex;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid ${color.border};
  border-radius: ${desktop.radiusControl};
  color: ${color.foreground};
  cursor: pointer;
  ${rowHover}
  ${focus}
`;

export const BellCount = styled(Text)`
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 1.25rem;
  padding: 0 0.3125rem;
  border-radius: 10px;
  background-color: ${desktop.count};
  color: ${desktop.countForeground};
  font-size: 0.75rem;
  line-height: 1.25rem;
  font-weight: 600;
  text-align: center;
`;

export const AccountButton = styled(ButtonBase)`
  display: flex;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--sidebar-border);
  border-radius: 50%;
  background-color: var(--sidebar-background);
  color: var(--sidebar-foreground);
  ${desktopText(desktopType.strong)}
  cursor: pointer;
  ${focus}
`;

/* ── The pop-ups under them ── */

export const HeaderPopover = styled(Popover)`
  ${popup}
  overflow-y: auto;
  margin-top: 2px;
  padding: 0;
`;

export const Rows = styled(Box)`
  padding: 0.5rem 0;
`;

const popupRow = css`
  display: flex;
  width: 100%;
  min-height: 3.5rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  text-align: left;
  cursor: pointer;
  ${rowHover}
  ${rowFocus}
`;

export const RowLink = styled(Link)`
  ${popupRow}
`;

export const RowButton = styled(ButtonBase)`
  ${popupRow}
`;

export const RowIcon = styled(Box)<{ $quiet?: boolean }>`
  display: flex;
  flex-shrink: 0;
  color: ${({ $quiet }) => ($quiet ? color.mutedForeground : color.primaryText)};
`;

export const RowText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const RowTitle = styled(Text)`
  display: block;
  ${desktopText(desktopType.strong)}
`;

export const RowHint = styled(Text)`
  display: block;
  ${desktopText(desktopType.small)}
  overflow-wrap: anywhere;
  color: ${color.mutedForeground};
`;

export const Person = styled(Box)`
  padding: 1rem;
  border-bottom: 1px solid ${color.border};
`;

export const BellHead = styled(Box)`
  display: flex;
  min-height: 4rem;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
`;

export const BellTitle = styled(Heading)`
  margin: 0;
  ${desktopText(desktopType.section)}
`;

export const BellRow = styled(ButtonBase)`
  display: flex;
  width: 100%;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid ${desktop.lineSoft};
  text-align: left;
  cursor: pointer;
  ${rowHover}
  ${rowFocus}
`;

export const When = styled(Quiet)`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const Unread = styled(Box)`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: ${color.primary};
`;

export const BellNote = styled(Paragraph)`
  margin: 0;
  padding: 1.5rem 1rem;
  border-top: 1px solid ${desktop.lineSoft};
  ${desktopText(desktopType.body)}
  text-align: center;
  color: ${color.mutedForeground};
`;
