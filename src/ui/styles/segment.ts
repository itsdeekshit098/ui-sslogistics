import { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, phone, phoneType, radius, shadow, space } from "../tokens/tokens";
import { colorTransition, desktopText, onDesktop, onHover, onPhone, phoneText, tapArea, text } from "./mixins";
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
    position: relative;
    isolation: isolate;
  `)}

  /* Desktop: no track, a row of separate boxes. */
  ${onDesktop(css`
    flex-wrap: wrap;
    gap: ${space[2]};
    padding: 0;
    border-radius: 0;
    background-color: transparent;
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

  ${tapArea}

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
      padding-inline: ${space[2]};
    }
    position: relative;
    z-index: 1;
    transition-duration: ${phone.segSlide};

    /* Once the sliding card is measured it draws the selection, not the segment. */
    [data-thumb] > &[aria-checked="true"] {
      background-color: transparent;
      box-shadow: none;
    }
    ${media.reducedMotion} {
      transition-duration: 0s;
    }
  `)}

  /* Desktop: a 36px box with a firm edge; the picked one is tinted blue. */
  ${(p) =>
    onDesktop(css`
      justify-content: center;
      min-height: ${desktop.chip};
      padding-block: 0;
      border: 1px solid ${p.$active ? color.primary : desktop.lineStrong};
      border-radius: ${desktop.radiusControl};
      background-color: ${p.$active ? desktop.selected : desktop.raised};
      color: ${p.$active ? desktop.selectedForeground : desktop.neutralForeground};
      box-shadow: none;
      ${desktopText(desktopType.strong)}
      white-space: nowrap;
      ${onHover(css`
        &:not(:disabled) {
          border-color: ${color.primary};
        }
      `)}
      &:focus-visible {
        outline: 3px solid ${desktop.selectedRing};
        outline-offset: 1px;
        box-shadow: none;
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
      ${onDesktop(css`
        min-height: ${space[8]};
        ${desktopText(desktopType.smallStrong)}
      `)}
    `}
  ${(p) =>
    p.$size === "lg" &&
    css`
      padding-inline: ${space[4]};
      padding-block: ${space[2.5]};
      ${text("base")}
      ${onDesktop(css`
        min-height: ${space[11]};
        ${desktopText(desktopType.strong)}
      `)}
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
      ${media.smallPhone} {
        padding-inline: ${space[1]};
      }
      /* A form's choice: equal boxes as tall as a field. */
      ${onDesktop(css`
        min-height: ${space[10]};
      `)}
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

/**
 * The selected segment's card on a phone: one card that slides (and resizes)
 * to whichever segment is picked, instead of jumping. Its place and width are
 * measured from the selected segment and passed in as `--seg-x` / `--seg-w`.
 * Desktop never draws it; there the selected segment keeps its own card.
 */
export const segmentThumb = css`
  ${onDesktop(css`
    display: none;
  `)}
  ${onPhone(css`
    display: none;
    [data-thumb] > & {
      display: block;
      position: absolute;
      z-index: 0;
      top: 0.1875rem;
      bottom: 0.1875rem;
      left: 0;
      width: var(--seg-w);
      transform: translateX(var(--seg-x));
      border-radius: calc(${phone.radiusIcon} - 0.1875rem);
      background-color: ${phone.segThumb};
      box-shadow:
        inset 0 0 0 1px ${phone.segThumbEdge},
        ${phone.segThumbShadow};
      pointer-events: none;
      transition-property: transform, width;
      transition-duration: ${phone.segSlide};
      transition-timing-function: cubic-bezier(0.3, 0.7, 0.2, 1);
    }
    /* The first placement, and a resize, land without sliding. */
    [data-thumb="still"] > & {
      transition: none;
    }
    ${media.reducedMotion} {
      transition: none;
    }
  `)}
`;
