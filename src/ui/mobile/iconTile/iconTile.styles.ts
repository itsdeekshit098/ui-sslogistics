import styled, { css } from "styled-components";
import { toneColors, type Tone } from "../../styles/tone";
import { color, phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";
import type { IconTileSize } from "./iconTile.types";

const sizes: Record<IconTileSize, ReturnType<typeof css>> = {
  sm: css`
    width: calc(${phone.iconTile} * 0.8);
    height: calc(${phone.iconTile} * 0.8);
    border-radius: calc(${phone.radiusIcon} * 0.8);
    ${phoneText(phoneType.caption)}
  `,
  default: css`
    width: ${phone.iconTile};
    height: ${phone.iconTile};
    border-radius: ${phone.radiusIcon};
    ${phoneText(phoneType.secondary)}
    font-weight: 700;
  `,
  md: css`
    width: ${phone.menuTile};
    height: ${phone.menuTile};
    border-radius: ${phone.radiusCard};
    ${phoneText(phoneType.row)}
    font-weight: 700;
  `,
  lg: css`
    width: ${phone.actionTile};
    height: ${phone.actionTile};
    border-radius: ${phone.radiusAction};
    ${phoneText(phoneType.row)}
    font-weight: 700;
  `,
};

export const Tile = styled.span<{
  $tone: Tone;
  $variant: "tint" | "filled" | "plain";
  $size: IconTileSize;
  $round: boolean;
}>`
  @layer ui {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    ${(p) => sizes[p.$size]}
    ${(p) =>
      p.$variant === "filled"
        ? css`
            background-color: ${toneColors[p.$tone].solid};
            color: ${toneColors[p.$tone].onSolid};
          `
        : p.$variant === "plain"
          ? css`
              background-color: ${color.card};
              color: ${toneColors[p.$tone].onSubtle};
            `
          : css`
              background-color: ${toneColors[p.$tone].subtle};
              color: ${toneColors[p.$tone].onSubtle};
            `}
    ${(p) =>
      p.$round &&
      css`
        border-radius: ${phone.radiusPill};
      `}
  }
`;
