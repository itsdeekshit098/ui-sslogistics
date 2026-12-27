import styled, { css } from "styled-components";
import { color, desktop, radius, space } from "../../tokens/tokens";
import { onDesktop, onPhone } from "../../styles/mixins";

/**
 * A bordered surface that holds a section of a page: a filter bar and a list,
 * say. On phones it drops its box, like the Flutter list screens, and the
 * sections inside sit on the page itself.
 */
export const Root = styled.section<{ $padded: boolean }>`
  @layer ui {
    border-radius: ${radius.card};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.border};
    background-color: ${color.card};
    color: ${color.cardForeground};
    ${(p) => p.$padded && `padding: ${space[4]};`}
  }

  ${onPhone(css`
    border-width: 0;
    border-radius: 0;
    background-color: transparent;
    padding: 0;
  `)}

  ${onDesktop(css`
    border-radius: ${desktop.radiusCard};
  `)}
`;
