import styled, { css } from "styled-components";
import { color } from "../../tokens/tokens";
import { onDesktop, onPhone, text } from "../../styles/mixins";
import { fieldStyles } from "../input/input.styles";

export const StyledTextarea = styled.textarea`
  @layer ui {
    ${fieldStyles}
    min-height: 80px;
  }

  /* Phones fill the field with the card colour, like Input. */
  ${onPhone(css`
    &:not(:disabled) {
      background-color: ${color.card};
    }
  `)}

  ${onDesktop(css`
    ${text("sm")}
  `)}
`;
