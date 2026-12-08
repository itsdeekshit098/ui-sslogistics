"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading, Text } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

/*
 * Two shapes (decision 0031): a list page has a large 26/700 title on the
 * page colour with no rule under it; a record page has a back chevron and
 * an 18/600 title on the card colour, ruled off from the page.
 */

export const Bar = styled(Box)<{ $detail: boolean }>`
  z-index: 35;
  display: flex;
  flex-shrink: 0;
  min-height: calc(3.5rem + env(safe-area-inset-top, 0px));
  align-items: center;
  gap: ${phone.gapSm};
  padding: calc(env(safe-area-inset-top, 0px) + 0.375rem) ${phone.gutter} 0.375rem;
  background-color: var(--background);

  ${(p) =>
    p.$detail &&
    css`
      padding-left: 0.25rem;
      border-bottom: 1px solid var(--border);
      background-color: var(--m-appbar);
    `}
`;

export const Title = styled(Heading)`
  min-width: 0;
  flex: 1;
  ${phoneText(phoneType.title)}
  letter-spacing: -0.025rem;
  color: var(--foreground);
`;

export const BackLabel = styled(Text)`
  min-width: 0;
  flex: 1;
  ${phoneText(phoneType.barTitle)}
  color: var(--foreground);
`;

export const BackButton = styled(ButtonBase)`
  display: flex;
  width: ${phone.tap};
  height: ${phone.tap};
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: ${phone.radiusControl};
  color: var(--foreground);
  &:active {
    background-color: var(--muted);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
`;

/** Where the page's main action and any extra bar buttons are placed. */
export const Actions = styled(Box)<{ $hidden?: boolean }>`
  display: flex;
  /* Hidden, not removed: the next page's main action portals in here. */
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
  flex-shrink: 0;
  align-items: center;
  gap: ${phone.gapSm};
  &:empty {
    display: none;
  }
`;

/** A phone-only page's title beside the back chevron (18/600), as a heading. */
export const BarHeading = styled(Heading)`
  min-width: 0;
  flex: 1;
  ${phoneText(phoneType.barTitle)}
  color: var(--foreground);
`;
