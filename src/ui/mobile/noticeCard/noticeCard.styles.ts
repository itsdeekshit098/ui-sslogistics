import styled, { css } from "styled-components";
import { toneColors, type Tone } from "../../styles/tone";
import { phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";

export const Card = styled.div<{ $button: boolean }>`
  @layer ui {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0.875rem;
    border: 0;
    border-radius: ${phone.radiusCard};
    background-color: ${phone.navy};
    color: ${phone.onNavy};
    text-align: left;
    ${(p) =>
      p.$button &&
      css`
        cursor: pointer;
        &:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
      `}
  }
`;

export const Icon = styled.span<{ $tone: Tone }>`
  @layer ui {
    display: inline-flex;
    flex: none;
    height: 2.5rem;
    width: 2.5rem;
    align-items: center;
    justify-content: center;
    border-radius: ${phone.radiusIcon};
    background-color: color-mix(in oklab, ${(p) => toneColors[p.$tone].accent} 28%, transparent);
    color: color-mix(in oklab, ${(p) => toneColors[p.$tone].accent} 60%, ${phone.onNavy});
  }
`;

export const Text = styled.span`
  @layer ui {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
  }
`;

export const Title = styled.span`
  @layer ui {
    ${phoneText(phoneType.row)}
    font-weight: 700;
  }
`;

export const Description = styled.span`
  @layer ui {
    ${phoneText(phoneType.secondary)}
    color: ${phone.onNavyMuted};
  }
`;

export const Chevron = styled.span`
  @layer ui {
    display: inline-flex;
    flex: none;
    color: ${phone.onNavyMuted};
  }
`;
