import styled, { css } from "styled-components";
import { space } from "../../tokens/tokens";
import { onDesktop, onPhone } from "../../styles/mixins";

/** A row of `StatCard`s: an even grid on desktop, two tiles to a row on phones. */
export const Root = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: ${space[3]};
  }

  ${onPhone(css`
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${space[2]};
  `)}

  ${onDesktop(css`
    gap: ${space[4]};
  `)}
`;
