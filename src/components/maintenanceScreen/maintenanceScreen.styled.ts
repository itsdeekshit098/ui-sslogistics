"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { WrenchIcon } from "@ui/icons";
import { Heading, Paragraph } from "@ui/components/text";

export const MaintenanceScreen2 = styled(Box)`
  position: fixed;
  inset: 0rem;
  z-index: 9999;
  display: flex;
  min-height: 100dvh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background-color: #0c1521;
  padding-inline: 1.5rem;
  text-align: center;
  color: #fff;
`;

export const Box2 = styled(Box)`
  border-radius: var(--radius);
  background-color: var(--warning-subtle);
  padding: 1.25rem;
`;

export const StyledWrenchIcon = styled(WrenchIcon)`
  color: oklch(82.8% 0.189 84.429);
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Paragraph2 = styled(Paragraph)`
  max-width: 28rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: oklch(70.4% 0.04 256.788);
`;

/** Desktop: over whatever page was open. */
export const DesktopCover = styled(Box)`
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow-y: auto;
`;
