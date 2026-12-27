import styled from "styled-components";
import { phoneText } from "../../styles/mixins";
import { color, phone, phoneType, space } from "../../tokens/tokens";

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

/** From 768px: the calendar in a pop-up under the field. */
export const Panel = styled.div`
  @layer ui {
    width: 21rem;
    padding: ${space[4]};
  }
`;

export const PanelFoot = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${space[3]};
    margin-top: ${space[3]};
    padding-top: ${space[3]};
    border-top: 1px solid ${color.border};
    & > :first-child {
      flex: 1;
      min-width: 0;
    }
  }
`;
