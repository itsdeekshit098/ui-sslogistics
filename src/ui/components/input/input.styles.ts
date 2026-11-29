import styled, { css } from "styled-components";
import { color, control, fontWeight, radius, space } from "../../tokens/tokens";
import { colorTransition, focusRing, onDesktop, onHover, onPhone, text } from "../../styles/mixins";

/** Shared by Input and Textarea: the look of a single text field. */
export const fieldStyles = css`
  display: flex;
  width: 100%;
  border-radius: ${radius.input};
  border-width: 1px;
  border-style: solid;
  border-color: ${color.input};
  background-color: ${color.background};
  padding-inline: ${space[3]};
  padding-block: ${space[2]};
  ${text("base")}

  ${colorTransition}

  &::placeholder {
    color: ${color.placeholderForeground};
  }

  ${onHover(css`
    &:not(:disabled):not(:focus-visible) {
      border-color: ${color.mutedForeground};
    }
  `)}

  &:focus-visible {
    ${focusRing}
  }

  /* A FormField marks a control with an error aria-invalid. */
  &[aria-invalid="true"] {
    border-color: ${color.destructive};

    &:focus-visible {
      box-shadow:
        0 0 0 2px ${color.background},
        0 0 0 4px ${color.destructive};
    }
  }

  &:disabled {
    cursor: not-allowed;
    background-color: ${color.muted};
    border-color: ${color.border};
    color: ${color.mutedForeground};
  }
`;

export const StyledInput = styled.input`
  @layer ui {
    ${fieldStyles}
    height: ${control.heightLg};

    &::file-selector-button {
      border-style: solid;
      border-width: 0;
      background-color: transparent;
      ${text("sm")}
      font-weight: ${fontWeight.medium};
    }
  }

  /* Phones fill the field with the card colour, like the Flutter app. */
  ${onPhone(css`
    background-color: ${color.card};
  `)}

  /* Desktop fields are a little shorter and set in 14px. */
  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
  `)}
`;

