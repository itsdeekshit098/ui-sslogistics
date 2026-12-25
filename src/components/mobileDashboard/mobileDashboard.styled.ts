"use client";

import styled from "styled-components";
import Image from "next/image";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Paragraph } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { color, phone, phoneType } from "@ui/tokens/tokens";

/*
 * Home (decision 0031): a navy hero that bleeds to the screen's edges, the
 * Today card overlapping its foot, then cards on the page's gutter. In the
 * home-screen app iOS paints the clock area navy to match (StatusTint,
 * app/layout.styled.ts).
 */
export const Root = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
  /* The admin main pads every page; Home's hero runs edge to edge. */
  margin: calc(-1 * ${phone.gutter}) calc(-1 * ${phone.gutter}) 0;
`;

/** Everything under the hero keeps the page's gutter. */
export const Body = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
  padding: 0 ${phone.gutter};
`;

/* The app icon itself, not a letter (the S road mark). */
export const BrandMark = styled(Image)`
  width: ${phone.iconTile};
  height: ${phone.iconTile};
  flex-shrink: 0;
  border-radius: ${phone.radiusIcon};
`;

/** A driver's Home: fewer cards, set closer together. */
export const DriverBody = styled(Body)`
  gap: ${phone.gap};
`;

/** A card's one figure, and what it counts. */
export const FigureLabel = styled(Paragraph)`
  margin: 0;
  ${phoneText(phoneType.secondary)}
  color: ${color.mutedForeground};
`;

export const FigureValue = styled(Box)`
  min-height: ${phoneType.title.leading};
  margin-top: 0.125rem;
  ${phoneText(phoneType.title)}
  font-variant-numeric: tabular-nums;
`;

/** The one thing a driver records, as Home's main button. */
export const AddFill = styled(Button)`
  gap: ${phone.gapSm};
`;

/** A driver's month so far, three figures to a row. */
export const Figures = styled(Box)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${phone.gapSm};
`;

export const Figure = styled(Box)`
  min-width: 0;
`;

/** Today's shifts, one box each; green once worked. */
export const ShiftBoxes = styled(Box)`
  display: flex;
  gap: ${phone.gapSm};
`;

export const ShiftBox = styled(Box)<{ $on: boolean }>`
  display: flex;
  width: ${phone.tap};
  height: ${phone.tap};
  align-items: center;
  justify-content: center;
  border-radius: ${phone.radiusIcon};
  ${phoneText(phoneType.row)}
  background-color: ${({ $on }) => ($on ? color.successSubtle : color.muted)};
  color: ${({ $on }) => ($on ? color.successSubtleForeground : color.mutedForeground)};
`;
