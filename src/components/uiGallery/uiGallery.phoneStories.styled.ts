"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** Parts stacked down the phone, with the page's gap between them. */
export const PhoneColumn = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: var(--m-gap-lg);
`;

/** A row of small parts (icon tiles) that wraps on a narrow phone. */
export const PhoneRow = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--m-gap);
`;

/**
 * Room under a part that is fixed to the bottom of the screen (the bottom
 * bar, the action bar), so the frame is tall enough to show it.
 */
export const FixedRoom = styled(Box)`
  min-height: 14rem;
`;

/** The hero bleeds to the frame's edges, as it does on Home. */
export const Bleed = styled(Box)`
  margin: calc(var(--m-gutter) * -1) calc(var(--m-gutter) * -1) 0;
`;

/** The overlapping card under the hero keeps the gutter. */
export const Gutter = styled(Box)`
  padding: 0 var(--m-gutter);
`;
