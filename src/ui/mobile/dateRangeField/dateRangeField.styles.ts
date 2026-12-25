import styled from "styled-components";
import { phoneText } from "../../styles/mixins";
import { color, phone, phoneType } from "../../tokens/tokens";

export const Sheet = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gap};
  }
`;

/** The days in words. Wraps, so nothing is cut off. */
export const Days = styled.span`
  @layer ui {
    min-width: 0;
    font-variant-numeric: tabular-nums;
  }
`;

export const Chosen = styled.div`
  @layer ui {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${phone.gap};
    ${phoneText(phoneType.row)}
  }
`;

export const Count = styled.span`
  @layer ui {
    flex: none;
    ${phoneText(phoneType.secondary)}
    color: ${color.mutedForeground};
  }
`;
