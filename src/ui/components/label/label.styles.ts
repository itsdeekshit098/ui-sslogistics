import styled, { css } from "styled-components";
import { desktopType, fontWeight } from "../../tokens/tokens";
import { desktopText, onDesktop, text } from "../../styles/mixins";

export const StyledLabel = styled.label`
  @layer ui {
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    line-height: 1;

    /* A field marked class="peer" that comes before the label and is disabled. */
    .peer:disabled ~ & {
      cursor: not-allowed;
      opacity: 70%;
    }
  }

  ${onDesktop(css`
    ${desktopText(desktopType.strong)}
  `)}
`;
