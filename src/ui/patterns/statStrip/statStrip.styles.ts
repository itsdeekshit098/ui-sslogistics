import styled, { css } from "styled-components";
import { space } from "../../tokens/tokens";
import { onPhone } from "../../styles/mixins";

/** A row of `StatCard`s: an even grid on desktop, one scrolling line of tiles on phones. */
export const Root = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: ${space[3]};
  }

  ${onPhone(css`
    display: flex;
    overflow-x: auto;
    scrollbar-width: none;
    gap: ${space[2]};
  `)}
`;
