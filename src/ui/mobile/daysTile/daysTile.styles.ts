import styled from "styled-components";
import { toneColors, type Tone } from "../../styles/tone";
import { phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";

export const Tile = styled.span<{ $tone: Tone }>`
  @layer ui {
    display: inline-flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3.25rem;
    border-radius: ${phone.radiusIcon};
    background-color: ${(p) => toneColors[p.$tone].subtle};
    color: ${(p) => toneColors[p.$tone].onSubtle};
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
`;

export const Count = styled.span<{ $long: boolean }>`
  @layer ui {
    ${phoneText(phoneType.sheetTitle)}
    ${(p) => p.$long && `font-size: ${phoneType.row.size};`}
    line-height: 1.5rem;
  }
`;

export const Unit = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 600;
  }
`;
