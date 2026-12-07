"use client";

import styled from "styled-components";
import Link from "next/link";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";

export const Root = styled(Box)`
  display: flex;
  flex-direction: column;
  /* The admin main pads every page; Home's header runs edge to edge. */
  margin: -0.75rem -0.75rem 0;
`;

export const Header = styled(Box)`
  padding: calc(env(safe-area-inset-top, 0px) + 0.5rem) 0.375rem 1.25rem 1rem;
  background-color: var(--m-navy);
  color: #ffffff;
  &:is(.dark *) {
    background-color: #0b1428;
    border-bottom: 1px solid var(--border);
  }
`;

export const HeaderTop = styled(Box)`
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.625rem;
`;

export const Brand = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.625rem;
`;

export const BrandMark = styled(Text)`
  display: flex;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  background-color: #2563eb;
  font-size: 1rem;
  font-weight: 600;
`;

export const BrandName = styled(Text)`
  font-size: 1rem;
  font-weight: 600;
`;

export const Greeting = styled(Heading)`
  margin-top: 0.875rem;
  padding-right: 0.625rem;
  font-size: 1.375rem;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.02rem;
  overflow-wrap: anywhere;
  color: #ffffff;
`;

export const SubLine = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.8125rem;
  color: #afbcd0;
`;

export const Sections = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.75rem;
`;

export const Section = styled(Box)`
  border: 1px solid var(--border);
  border-radius: var(--m-radius-card);
  background-color: var(--card);
`;

export const SectionTitle = styled(Heading)`
  padding: 0.75rem 0.875rem 0.125rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const TileGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  row-gap: 0.25rem;
  padding: 0.25rem 0.25rem 0.375rem;
`;

export const TileLink = styled(Link)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.125rem;
  border-radius: 0.375rem;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  &:active {
    background-color: var(--muted);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
  }
`;

export const TileIconBox = styled(Text)`
  position: relative;
  display: flex;
  width: 3rem;
  height: 3rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--m-radius-tile);
  background-color: color-mix(in oklab, var(--primary) 10%, var(--card));
  color: var(--primary);
`;

export const TileIcon = styled.svg`
  flex-shrink: 0;
`;

export const TileLabel = styled(Text)`
  font-size: 0.75rem;
  line-height: 0.9375rem;
  font-weight: 500;
  text-align: center;
  overflow-wrap: anywhere;
  color: var(--foreground);
`;

export const Count = styled(Text)`
  position: absolute;
  top: -0.375rem;
  right: -0.5rem;
  display: flex;
  min-width: 1.25rem;
  height: 1.25rem;
  align-items: center;
  justify-content: center;
  padding-inline: 0.3125rem;
  border: 2px solid var(--card);
  border-radius: 0.25rem;
  background-color: var(--destructive);
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--destructive-foreground);
`;
