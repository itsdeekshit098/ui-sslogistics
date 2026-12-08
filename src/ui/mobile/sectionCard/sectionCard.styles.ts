import styled, { css } from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";

export const Section = styled.section<{ $variant: "inset" | "list" | "raised" }>`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gap};
    min-width: 0;
    color: ${color.foreground};
    ${(p) =>
      p.$variant !== "list" &&
      css`
        padding: ${phone.gapLg};
        border-radius: ${p.$variant === "raised" ? phone.radiusHeroCard : phone.radiusCard};
        background-color: ${color.card};
        box-shadow: ${p.$variant === "raised" ? phone.raisedShadow : phone.cardShadow};
      `}
  }
`;

export const Head = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${phone.gapSm};
    min-width: 0;
  }
`;

export const Title = styled.h2<{ $size: "section" | "group" }>`
  @layer ui {
    margin: 0;
    min-width: 0;
    ${(p) => (p.$size === "group" ? phoneText(phoneType.group) : phoneText(phoneType.section))}
    ${(p) => p.$size === "group" && `color: ${color.mutedForeground};`}
    overflow-wrap: anywhere;
  }
`;

export const Meta = styled.span`
  @layer ui {
    display: inline-flex;
    flex: none;
    align-items: center;
  }
`;

export const Spacer = styled.span`
  @layer ui {
    flex: 1;
  }
`;

export const ActionSlot = styled.span`
  @layer ui {
    display: inline-flex;
    flex: none;
    align-items: center;
  }
`;

/** The white card of rows in the `list` variant. */
export const ListCard = styled.div`
  @layer ui {
    overflow: hidden;
    border-radius: ${phone.radiusCard};
    background-color: ${color.card};
    box-shadow: ${phone.cardShadow};
  }
`;

export const Footer = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gapSm};
  }
`;
