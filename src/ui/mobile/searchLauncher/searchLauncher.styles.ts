import styled, { css } from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { focusRing, phoneText } from "../../styles/mixins";

export const Field = styled.a<{ $variant: "default" | "onNavy" }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-width: 0;
    height: ${phone.search};
    padding: 0 ${phone.gapLg};
    border: 1px solid ${color.input};
    border-radius: ${phone.radiusPill};
    background-color: ${color.card};
    font: inherit;
    color: ${color.mutedForeground};
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    ${phoneText(phoneType.input)}
    ${(p) =>
      p.$variant === "onNavy" &&
      css`
        border-color: transparent;
      `}
    &:focus-visible {
      ${focusRing}
    }
  }
`;

/** The hint: a search placeholder is the one place a phone line may end in "…". */
export const Hint = styled.span`
  @layer ui {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
