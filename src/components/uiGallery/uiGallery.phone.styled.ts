"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Frame } from "@ui/components/frame";

export const Column = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Controls = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
`;

/** The grey stand the phone frames sit on. */
export const Stand = styled(Box)`
  display: flex;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background-color: var(--muted);
  padding: 1.5rem 1rem;
  overflow-x: auto;
`;

/** A phone-wide window onto the frame page. Width from the switch; height from the page inside. */
export const PhoneWindow = styled(Frame).attrs<{ $width: number; $height: number }>((p) => ({
  style: { "--frame-width": `${p.$width}px`, "--frame-height": `${p.$height}px` } as Record<string, string>,
}))<{ $width: number; $height: number }>`
  flex: none;
  width: var(--frame-width);
  height: var(--frame-height);
  border: 1px solid var(--border);
  border-radius: 1.5rem;
  background-color: var(--background);
`;

/** The frame page itself: the phone's page colour, the page's edges. */
export const FramePage = styled(Box)`
  min-height: 100dvh;
  padding: var(--m-gutter);
  background-color: var(--background);
  color: var(--foreground);
`;
