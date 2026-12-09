import styled, { css } from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { toneColors } from "../../styles/tone";
import { phoneText } from "../../styles/mixins";

type Variant = "navy" | "plain";

export const Card = styled.section<{ $variant: Variant }>`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gap};
    min-width: 0;
    padding: ${phone.gapLg};
    border-radius: ${phone.radiusHeroCard};
    ${(p) =>
      p.$variant === "navy"
        ? css`
            background-color: ${phone.summaryBg};
            color: ${phone.onNavy};
          `
        : css`
            background-color: ${color.card};
            color: ${color.foreground};
            box-shadow: ${phone.cardShadow};
          `}
  }
`;

export const Top = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-start;
    gap: ${phone.gapSm};
  }
`;

export const Figure = styled.div`
  @layer ui {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
  }
`;

export const Label = styled.span<{ $variant: Variant }>`
  @layer ui {
    ${phoneText(phoneType.secondary)}
    color: ${(p) => (p.$variant === "navy" ? phone.onNavyMuted : color.mutedForeground)};
  }
`;

export const Value = styled.span`
  @layer ui {
    ${phoneText(phoneType.hero)}
    letter-spacing: -0.03rem;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
`;

export const Stats = styled.dl`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
    gap: ${phone.gapSm} ${phone.gap};
    margin: 0;
  }
`;

export const Stat = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
  }
`;

export const StatLabel = styled.dt<{ $variant: Variant }>`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 400;
    color: ${(p) => (p.$variant === "navy" ? phone.onNavyMuted : color.mutedForeground)};
  }
`;

const statTone = {
  default: "inherit",
  success: toneColors.success.onSubtle,
  warning: toneColors.warning.onSubtle,
  danger: toneColors.danger.onSubtle,
} as const;

export const StatValue = styled.dd<{ $tone: keyof typeof statTone; $variant: Variant }>`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.body)}
    font-weight: 600;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: ${(p) => (p.$variant === "navy" && p.$tone !== "default" ? "inherit" : statTone[p.$tone])};
  }
`;

export const Alert = styled.p`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${phone.gapSm};
    margin: 0;
    padding: ${phone.gapSm} ${phone.gap};
    border-radius: ${phone.radiusIcon};
    background-color: ${toneColors.danger.subtle};
    color: ${toneColors.danger.onSubtle};
    ${phoneText(phoneType.secondary)}
    font-weight: 600;
    overflow-wrap: anywhere;
  }
`;

/** The red line as a button, when it opens what is overdue. */
export const AlertButton = styled(Alert).attrs({ as: "button", type: "button" })`
  @layer ui {
    width: 100%;
    border: 0;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    & > span {
      flex: 1;
    }

    &:focus-visible {
      outline: 2px solid ${color.ring};
      outline-offset: 2px;
    }
  }
`;
