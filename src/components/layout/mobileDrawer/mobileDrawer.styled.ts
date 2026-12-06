"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { List as UiList, ListItem as UiListItem } from "@ui/components/list";

/** Covers the page down to the bottom bar, which stays visible below it. */
export const Panel = styled(Box)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: calc(var(--m-bottom-nav) + env(safe-area-inset-bottom, 0px));
  z-index: 36;
  display: flex;
  flex-direction: column;
  background-color: var(--background);
  outline: none;
`;

export const MenuBar = styled(Box)`
  display: flex;
  flex-shrink: 0;
  min-height: calc(3.5rem + env(safe-area-inset-top, 0px));
  align-items: center;
  padding: env(safe-area-inset-top, 0px) 1rem 0;
  border-bottom: 1px solid var(--border);
  background-color: var(--card);
`;

export const MenuTitle = styled(Heading)`
  font-size: 1.25rem;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.0125rem;
  color: var(--foreground);
`;

export const MenuBody = styled(Box)`
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  padding: 0.75rem;
  & > * {
    flex-shrink: 0;
  }
`;

const surface = `
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const ProfileCard = styled(Box)`
  ${surface}
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
`;

export const Avatar = styled(Text)`
  display: flex;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background-color: var(--primary);
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary-foreground);
`;

export const ProfileText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const ProfileName = styled(Paragraph)`
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
  color: var(--foreground);
`;

export const ProfileRole = styled(Paragraph)`
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--muted-foreground);
`;

export const SectionLabel = styled(Paragraph)`
  padding: 0 0.25rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const List = styled(UiList)`
  ${surface}
  margin: -0.375rem 0 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
`;

export const ListItem = styled(UiListItem)`
  & + & {
    border-top: 1px solid var(--border);
  }
`;

export const ItemLink = styled(Link)`
  display: flex;
  min-height: 3.25rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  font-size: 0.9375rem;
  color: var(--foreground);
  text-decoration: none;
  &[aria-current="page"] {
    font-weight: 600;
    color: var(--primary);
  }
  &:active {
    background-color: var(--muted);
  }
`;

export const ItemIcon = styled.svg`
  flex-shrink: 0;
  color: var(--muted-foreground);
  a[aria-current="page"] & {
    color: var(--primary);
  }
`;

export const ItemText = styled(Text)`
  min-width: 0;
  flex: 1;
`;

export const Hint = styled(Paragraph)`
  margin-top: -0.375rem;
  padding: 0 0.25rem;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const ThemeRow = styled(Box)`
  ${surface}
  display: flex;
  min-height: 3.5rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.5rem 0.5rem 1rem;
  color: var(--muted-foreground);
`;

export const ThemeLabel = styled(Text)`
  flex: 1;
  font-size: 0.9375rem;
  color: var(--foreground);
`;
