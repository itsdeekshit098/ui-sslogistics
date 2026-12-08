import { css } from "styled-components";
import { color, fontWeight, phone, phoneType, radius, shadow, space } from "../tokens/tokens";
import { colorTransition, onHover, onPhone, phoneText, text } from "./mixins";
import { media } from "../tokens/media";

/*
 * The look of SegmentedControl: a grey track with a raised card for the active
 * segment. Phones keep this look, with taller segments.
 */

export const segmentTrack = css`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[1]};
    border-radius: ${radius.base};
    background-color: ${color.muted};
    padding: ${space[1]};
  }

  /* Phones: the design's grey track, 36 high (decision 0030). */
  ${onPhone(css`
    gap: 0.125rem;
    padding: 0.1875rem;
    border-radius: ${phone.radiusIcon};
    background-color: ${phone.segTrack};
  `)}
`;

export const segment = css<{ $active: boolean }>`
  @layer ui {
    border-radius: ${radius.xs};
    padding-inline: ${space[3]};
    padding-block: ${space[1.5]};
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    ${colorTransition}

    &:focus-visible {
      outline-style: none;
      box-shadow:
        0 0 0 2px ${color.muted},
        0 0 0 4px ${color.ring};
    }

    ${(p) =>
      p.$active
        ? css`
            background-color: ${color.card};
            color: ${color.foreground};
            box-shadow: ${shadow.xs};
          `
        : css`
            color: ${color.mutedForeground};
            ${onHover(css`
              color: ${color.foreground};
            `)}
          `}
  }

  /* Phones: segments fill the 36px track, label 14 (13 under 360px). */
  ${onPhone(css`
    justify-content: center;
    min-height: calc(${phone.segHeight} - 0.375rem);
    padding-block: 0;
    border-radius: calc(${phone.radiusIcon} - 0.1875rem);
    ${phoneText(phoneType.secondary)}
    font-weight: ${fontWeight.semibold};
    ${media.smallPhone} {
      font-size: ${phoneType.small.size};
    }
  `)}
`;

export type SegmentSize = "sm" | "default" | "lg";

/** Added only when asked for, after the phone rules, so the default look is untouched. */
export const segmentSize = css<{ $size?: SegmentSize; $fullWidth?: boolean }>`
  ${(p) =>
    p.$size === "sm" &&
    css`
      padding-inline: ${space[2]};
      padding-block: ${space[0.5]};
      ${text("xs")}
    `}
  ${(p) =>
    p.$size === "lg" &&
    css`
      padding-inline: ${space[4]};
      padding-block: ${space[2.5]};
      ${text("base")}
    `}
  ${(p) =>
    p.$fullWidth &&
    css`
      flex: 1;
      justify-content: center;
      /* A shared row is narrow on a phone: labels stay on one line. */
      min-width: 0;
      white-space: nowrap;
      padding-inline: ${space[2]};
    `}
`;

export const fullWidthTrack = css<{ $fullWidth?: boolean }>`
  ${(p) =>
    p.$fullWidth &&
    css`
      display: flex;
      width: 100%;
    `}
`;
