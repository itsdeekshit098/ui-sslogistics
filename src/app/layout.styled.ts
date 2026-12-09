"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/* Sets the colour iOS paints behind the clock in the home-screen app, and so
   stops iOS 26/27 blurring the top of every page (decision 0029). WebKit looks
   for a full-width fixed element at the top of the page and fills the status
   bar with its background-color; with none it draws a frosted blur over the
   page instead. This one is 11px tall (over 10px, so WebKit takes the colour
   straight from CSS), sits above everything, takes no taps, and paints
   nothing: background-clip: text with no text. The colour is
   --m-status-tint, set in globals.css to match the page's top bar. */
export const StatusTint = styled(Box)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2147483647;
  height: 11px;
  pointer-events: none;
  background-color: var(--m-status-tint);
  -webkit-background-clip: text;
  background-clip: text;
`;
