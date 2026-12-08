"use client";

import styled from "styled-components";
import Image from "next/image";
import { Box } from "@ui/components/box";
import { phone } from "@ui/tokens/tokens";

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
