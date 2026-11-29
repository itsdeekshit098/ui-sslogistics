import styled from "styled-components";
import { color, mix, radius, space } from "../../tokens/tokens";

/** The marked part of the text. */
export const Mark = styled.mark`
  @layer ui {
    border-radius: ${radius.sm};
    background-color: ${mix(color.warning, 35)};
    padding-inline: ${space[0.5]};
    color: inherit;
  }
`;
