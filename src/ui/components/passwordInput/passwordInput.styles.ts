import styled, { css } from "styled-components";
import { Button } from "../button";
import { Input } from "../input";
import { color, radius, space } from "../../tokens/tokens";
import { onHover } from "../../styles/mixins";

export const Root = styled.div`
  @layer ui {
    position: relative;
  }
`;

/** Keeps typed text clear of the button. */
export const Field = styled(Input)`
  @layer ui {
    padding-right: ${space[10]};
  }
`;

export const Toggle = styled(Button)`
  @layer ui {
    position: absolute;
    top: 50%;
    right: ${space[1]};
    width: ${space[8]};
    height: ${space[8]};
    translate: 0 -50%;
    border-radius: ${radius.base};
    color: ${color.mutedForeground};

    ${onHover(css`
      color: ${color.foreground};
    `)}
  }
`;
