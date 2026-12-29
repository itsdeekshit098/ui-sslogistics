"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Text } from "@ui/components/text";
import { onPhone, phoneText } from "@ui/styles/mixins";
import { ListRow } from "@ui/mobile/listRow";
import { media } from "@ui/tokens/media";
import { toneColors } from "@ui/styles/tone";
import { phone, phoneType } from "@ui/tokens/tokens";

export const Page = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: ${phone.gapLg};
`;

export const LateTitle = styled(Text)`
  color: ${toneColors.danger.onSubtle};
`;

/** A late or coming thing. On the narrowest phones its button goes under the words, so an amount or a plate never breaks. */
export const LiveListRow = styled(ListRow)<{ $button: boolean }>`
  ${media.smallPhone} {
    ${(p) =>
      p.$button &&
      css`
        flex-wrap: wrap;
        row-gap: 0;
        & > :first-child {
          flex-basis: 100%;
          padding-bottom: ${phone.gapSm};
        }
        & > :last-child {
          /* Under the words: the row's edge, the days tile and the gap. */
          margin-left: calc(${phone.gapLg} + 3rem + ${phone.gap});
          padding-bottom: ${phone.gap};
        }
      `}
  }
`;

/** The rest of the sentence after a person's name: "Srinivas Goud added 120 L". */
export const Did = styled(Text)`
  font-weight: 400;
`;

/** Wide screens have no phone top bar, so its two buttons sit here. */
export const PageActions = styled(Box)`
  display: flex;
  justify-content: flex-end;
  gap: ${phone.gapSm};
`;

/** The green tick over "All caught up". */
export const CaughtUp = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 2.5rem 1rem 1.5rem;
  text-align: center;
`;

export const CaughtUpTick = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.5rem;
  height: 4.5rem;
  margin-bottom: 1rem;
  border-radius: ${phone.radiusPill};
  background-color: ${toneColors.success.subtle};
  color: ${toneColors.success.onSubtle};
`;

export const CaughtUpTitle = styled(Heading)`
  ${onPhone(phoneText(phoneType.sheetTitle))}
  font-weight: 700;
`;

export const CaughtUpNext = styled(Text)`
  ${onPhone(phoneText(phoneType.body))}
  color: var(--muted-foreground);
`;

/** The dot on an unread notification. */
export const UnreadDot = styled(Text)`
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${phone.radiusPill};
  background-color: var(--m-unread);
`;
