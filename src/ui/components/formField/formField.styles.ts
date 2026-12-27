import styled, { css } from "styled-components";
import { color, desktopType, fontWeight, space } from "../../tokens/tokens";
import { desktopText, onDesktop, text } from "../../styles/mixins";
import { media } from "../../tokens/media";
import { Label } from "../label";

const noteOnDesktop = onDesktop(css`
  ${desktopText(desktopType.small)}
`);

/** Its place in a `wideForm` grid. */
const place = css<{ $at?: number; $span?: number }>`
  ${(p) =>
    p.$at !== undefined &&
    onDesktop(css`
      order: ${p.$at};
      grid-column: span ${p.$span ?? 2};
    `)}
`;

/** A label, its control and the hint or error beneath, stacked. */
export const Root = styled.div<{ $at?: number; $span?: number }>`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[2]};
  }

  ${onDesktop(css`
    gap: ${space[1.5]};
    min-width: 0;
  `)}
  ${place}
`;

export const Slot = styled.div<{ $at?: number; $span?: number }>`
  @layer ui {
    display: contents;
  }
  ${onDesktop(css`
    display: block;
    min-width: 0;
  `)}
  ${place}
`;

export const FieldLabel = styled(Label)`
  @layer ui {
    display: block;
  }
`;

export const Required = styled.span`
  @layer ui {
    color: ${color.destructive};
  }
`;

export const Optional = styled.span`
  @layer ui {
    font-weight: ${fontWeight.normal};
    color: ${color.mutedForeground};
    ${media.phone} {
      display: none;
    }
  }
`;

export const Hint = styled.p`
  @layer ui {
    ${text("xs")}
    color: ${color.mutedForeground};
  }

  ${noteOnDesktop}
`;

export const ErrorText = styled.p`
  @layer ui {
    ${text("xs")}
    color: ${color.destructive};
  }

  ${noteOnDesktop}
`;
