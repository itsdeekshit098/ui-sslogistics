import styled, { css } from "styled-components";
import { color, radius, space } from "../../tokens/tokens";
import { colorTransition, focusRing, onHover, text } from "../../styles/mixins";

export const Wrapper = styled.label<{ $disabled: boolean }>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[2]};
    ${text("sm")}
    color: ${color.foreground};
    cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
    opacity: ${(p) => (p.$disabled ? "50%" : "100%")};
  }
`;

/** The real <input type="radio">, drawn as a ring: arrow keys, focus and forms stay native. */
export const Dot = styled.input`
  @layer ui {
    appearance: none;
    position: relative;
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    margin: 0;
    border-radius: ${radius.full};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.input};
    background-color: ${color.background};
    cursor: inherit;
    ${colorTransition}

    ${onHover(css`
      &:not(:disabled):not(:checked) {
        border-color: ${color.mutedForeground};
      }
    `)}

    &:focus-visible {
      ${focusRing}
    }

    &:checked {
      border-color: ${color.primary};
      background-color: ${color.primary};
    }

    /* The centre dot. */
    &:checked::after {
      content: "";
      position: absolute;
      inset: 30%;
      border-radius: ${radius.full};
      background-color: ${color.primaryForeground};
    }
  }
`;

export const Group = styled.fieldset<{ $horizontal: boolean }>`
  @layer ui {
    display: flex;
    flex-direction: ${(p) => (p.$horizontal ? "row" : "column")};
    flex-wrap: wrap;
    gap: ${space[3]};
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }
`;
