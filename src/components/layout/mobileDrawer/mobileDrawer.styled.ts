"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Text } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

/** Covers the whole page; the bottom bar floats over its foot. */
export const Panel = styled(Box)`
  position: fixed;
  inset: 0;
  z-index: 36;
  display: flex;
  flex-direction: column;
  background-color: var(--background);
  outline: none;
`;

/** The large list title (26/700), as on every list screen. */
export const MenuBar = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  min-height: calc(3.5rem + env(safe-area-inset-top, 0px));
  padding: env(safe-area-inset-top, 0px) ${phone.gutter} 0.25rem;
  background-color: var(--background);
`;

export const MenuTitle = styled(Heading)`
  ${phoneText(phoneType.title)}
  color: var(--foreground);
`;

export const MenuBody = styled(Box)`
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: ${phone.gapLg};
  overflow-y: auto;
  /* The page's edges, and room at the foot for the floating bottom bar. */
  padding: ${phone.gap} ${phone.gutter} calc(var(--mobile-bottom-clearance, 0px) + var(--m-bottom-nav, 0px) + 1rem);
  & > * {
    flex-shrink: 0;
  }
`;

/** A settings line inside a card: icon, label and a control on the right. */
export const SettingRow = styled(Box)`
  display: flex;
  align-items: center;
  gap: ${phone.gap};
  min-height: ${phone.rowMin};
  /* The choices drop under the label where both do not fit. */
  flex-wrap: wrap;
`;

export const SettingLabel = styled(Text)`
  flex: 1;
  min-width: max-content;
  ${phoneText(phoneType.row)}
  color: var(--foreground);
`;
