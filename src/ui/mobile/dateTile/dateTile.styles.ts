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
    width: 3.25rem;
    min-height: 3.625rem;
    padding-block: 0.375rem;
    border-radius: ${phone.radiusIcon};
    background-color: ${(p) => toneColors[p.$tone].subtle};
    color: ${(p) => toneColors[p.$tone].onSubtle};
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
`;

export const Small = styled.span`
  @layer ui {
    ${phoneText(phoneType.label)}
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }
`;

export const Day = styled.span`
  @layer ui {
    ${phoneText(phoneType.stat)}
    line-height: 1.625rem;
  }
`;
