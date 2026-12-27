"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Text } from "@ui/components/text";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const PanelBody = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-top: 0.5rem;
`;

export const PanelFoot = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  width: 100%;
`;

export const GrowButton = styled(Button)`
  flex: 1;
`;

export const DangerButton = styled(Button)`
  color: var(--destructive-subtle-foreground);
  border-color: color-mix(in srgb, var(--destructive) 45%, transparent);
`;

export const PhaseLine = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
`;

/** A line of its own among the filters. */
export const Full = styled(Box)`
  grid-column: 1 / -1;
`;

export const DateFields = styled(Full)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
`;

export const Quiet = styled(Text)`
  grid-column: 1 / -1;
  display: block;
  color: var(--muted-foreground);
`;

export const Route = styled(Text)`
  font-weight: 500;
  /* Not "anywhere": that let the column shrink until a place name broke in the middle. */
  overflow-wrap: break-word;
`;

