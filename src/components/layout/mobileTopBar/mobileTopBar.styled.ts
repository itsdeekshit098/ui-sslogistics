"use client";

import { media } from "@ui/tokens/media";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading, Text } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

type Shape = "tab" | "module" | "record";

/*
 * Three shapes on the page colour, no rule under them (v2 design): a tab has
 * a large 26/700 title; a module a back chevron and an 18/600 title; a record
 * a back chevron and its actions only.
 */

export const Bar = styled(Box)<{ $shape: Shape }>`
  z-index: 35;
  display: flex;
  flex-shrink: 0;
  min-height: calc(3.5rem + env(safe-area-inset-top, 0px));
  align-items: center;
  gap: ${phone.gapSm};
  padding: calc(env(safe-area-inset-top, 0px) + 0.375rem) ${phone.gutter} 0.375rem;
  background-color: var(--background);
  ${media.smallPhone} {
    gap: 0.25rem;
  }

  ${(p) =>
    p.$shape !== "tab" &&
    css`
      padding-left: 0.25rem;
      padding-right: 0.5rem;
    `}
`;

export const Title = styled(Heading)`
  min-width: 0;
  flex: 1;
  ${phoneText(phoneType.title)}
  letter-spacing: -0.025rem;
  color: var(--foreground);
  /* "Attendance" shares the narrowest phones' bar with a switch and a button. */
  ${media.smallPhone} {
    font-size: 1.375rem;
  }
`;

export const BarTitles = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
`;

/** A module's or phone-only page's title beside the back chevron (18/600). */
export const BarHeading = styled(Heading)`
  ${phoneText(phoneType.barTitle)}
  color: var(--foreground);
  ${media.smallPhone} {
    font-size: 1rem;
  }
`;

export const BarSub = styled(Text)`
  ${phoneText(phoneType.small)}
  font-weight: 400;
  color: var(--muted-foreground);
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
export const Actions = styled(Box)<{ $hidden?: boolean; $shape: Shape }>`
  display: flex;
  /* Hidden, not removed: the next page's main action portals in here. */
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
  flex-shrink: 0;
  align-items: center;
  gap: ${phone.gapSm};
  &:empty {
    display: none;
  }

  /* The page's main action: a pill. Soft blue on a module, solid on a tab. */
  [data-ui="bar-action"] {
    order: 2;
    height: ${phone.btnSm};
    padding-inline: 0.875rem;
    border-radius: ${phone.radiusPill};
    background-color: color-mix(in oklab, var(--primary) 12%, var(--card));
    color: var(--primary-text);
    ${phoneText(phoneType.body)}
    font-weight: 600;
  }

  ${(p) =>
    p.$shape === "tab" &&
    css`
      [data-ui="bar-action"] {
        height: ${phone.tap};
        padding-inline: 1rem;
        background-color: var(--primary);
        color: var(--primary-foreground);
      }
      /* Icon buttons come first on a tab, as white circles (Search). */
      [data-ui="bar-icon"] {
        order: 1;
        border-radius: 50%;
        background-color: var(--card);
        color: var(--foreground);
      }
    `}

  ${(p) =>
    p.$shape === "record" &&
    css`
      [data-ui="bar-action"] {
        height: ${phone.tap};
        padding-inline: 0.75rem;
        background-color: transparent;
        color: var(--primary-text);
      }
      [data-ui="bar-icon"] {
        color: var(--foreground);
      }
    `}
`;
