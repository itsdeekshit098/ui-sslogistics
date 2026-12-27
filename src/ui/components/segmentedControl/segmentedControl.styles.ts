import type { CSSProperties } from "react";
import styled, { css } from "styled-components";
import { color, desktopType, fontWeight, mix, radius, space } from "../../tokens/tokens";
import { desktopText, onDesktop, text } from "../../styles/mixins";
import { fullWidthTrack, segment, segmentSize, segmentThumb, segmentTrack, type SegmentSize } from "../../styles/segment";

export const Track = styled.div<{ $fullWidth?: boolean }>`
  ${segmentTrack}
  ${fullWidthTrack}
`;

export const Segment = styled.button<{ $active: boolean; $size?: SegmentSize; $fullWidth?: boolean }>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[1.5]};

    &:disabled {
      cursor: not-allowed;
      opacity: 60%;
    }

    /* Hover only brightens an enabled segment. */
    ${(p) =>
      !p.$active &&
      css`
        @media (hover: hover) {
          &:hover:disabled {
            color: ${color.mutedForeground};
          }
        }
      `}
  }

  ${segment}
  ${segmentSize}
`;

export const Count = styled.span<{ $active: boolean; $warning?: boolean }>`
  @layer ui {
    ${text("xs")}
    font-variant-numeric: tabular-nums;
    color: ${(p) => (p.$active ? color.mutedForeground : mix(color.mutedForeground, 70))};
    ${(p) =>
      p.$warning &&
      css`
        min-width: ${space[5]};
        padding-inline: ${space[1.5]};
        padding-block: ${space[0.5]};
        border-radius: ${radius.full};
        background-color: ${color.warningSubtle};
        color: ${color.warningSubtleForeground};
        font-weight: ${fontWeight.semibold};
        text-align: center;
      `}
  }

  /* Desktop: the count is a lighter echo of the name. */
  ${(p) =>
    !p.$warning &&
    onDesktop(css`
      ${desktopText(desktopType.body)}
      font-weight: ${fontWeight.medium};
      color: inherit;
      opacity: 0.78;
    `)}
`;

/** The sliding card behind the selected segment (phones only). */
export const Thumb = styled.span.attrs<{ $x: number; $w: number }>((p) => ({
  "aria-hidden": true,
  style: { "--seg-x": `${p.$x}px`, "--seg-w": `${p.$w}px` } as CSSProperties,
}))`
  ${segmentThumb}
`;
