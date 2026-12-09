import styled, { css } from "styled-components";
import { Button } from "../button";
import { Input } from "../input";
import { color, radius, space } from "../../tokens/tokens";
import { onHover, onPhone } from "../../styles/mixins";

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

  /*
   * Phones: Safari masks a password with "●" drawn in the field's own font,
   * and the app font's "●" is nearly as big as a capital letter. The system
   * font's dot is the small one iOS uses in its own password fields. Only the
   * masked text changes; the placeholder and shown text keep the app font.
   */
  ${onPhone(css`
    &[type="password"]:not(:placeholder-shown) {
      font-family: -apple-system, system-ui, sans-serif;
      font-weight: 400;
      letter-spacing: 0.125em;
    }
  `)}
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
