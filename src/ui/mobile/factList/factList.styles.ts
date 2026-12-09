import styled from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { toneColors } from "../../styles/tone";
import { phoneText } from "../../styles/mixins";

export const List = styled.dl`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gapSm};
    margin: 0;
  }
`;

export const Item = styled.div`
  @layer ui {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${phone.gap};
  }
`;

export const Label = styled.dt`
  @layer ui {
    min-width: 0;
    ${phoneText(phoneType.body)}
    color: ${color.mutedForeground};
  }
`;

const valueTone = {
  default: color.foreground,
  success: toneColors.success.onSubtle,
  warning: toneColors.warning.onSubtle,
  danger: toneColors.danger.onSubtle,
} as const;

export const Value = styled.dd<{ $tone: keyof typeof valueTone }>`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.body)}
    font-weight: 700;
    text-align: right;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
    color: ${(p) => valueTone[p.$tone]};
  }
`;
