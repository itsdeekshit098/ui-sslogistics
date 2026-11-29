import styled, { css } from "styled-components";
import { color, fontWeight, space } from "../../tokens/tokens";
import { onDesktop } from "../../styles/mixins";

export const Root = styled.div`
  @layer ui {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: ${space[1]};
    text-align: center;
    font-weight: ${fontWeight.semibold};
    color: ${color.foreground};
  }

  ${onDesktop(css`
    gap: ${space[2]};
  `)}
`;
