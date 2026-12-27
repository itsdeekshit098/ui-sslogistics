import styled, { css } from "styled-components";
import { color, space } from "../../tokens/tokens";
import { onDesktop, onPhone, text } from "../../styles/mixins";
import { desktopField, fieldStyles } from "../input/input.styles";

export const StyledTextarea = styled.textarea`
  @layer ui {
    ${fieldStyles}
    min-height: 5rem;
  }

  /* Phones fill the field with the card colour, like Input. */
  ${onPhone(css`
    &:not(:disabled) {
      background-color: ${color.card};
    }
  `)}

  ${onDesktop(css`
    ${text("sm")}
    ${desktopField}
    padding-block: ${space[2.5]};
  `)}
`;
