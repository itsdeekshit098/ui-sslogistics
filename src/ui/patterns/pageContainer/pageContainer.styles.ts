import styled, { css } from "styled-components";
import { desktop, space } from "../../tokens/tokens";
import { media } from "../../tokens/media";

const WIDTH = { narrow: "48rem", default: "90rem", full: "none" } as const;
export type PageWidth = keyof typeof WIDTH;

/** The page's column: centred, capped so a wide monitor does not stretch a form, with the page's side padding. */
export const Root = styled.div<{ $width: PageWidth }>`
  @layer ui {
    width: 100%;
    max-width: ${(p) => WIDTH[p.$width]};
    margin-inline: auto;
    padding-inline: ${space[4]};
    display: flex;
    flex-direction: column;
    gap: ${space[6]};
  }

  ${media.desktop} {
    ${(p) => css`
      padding-inline: ${desktop.gutter};
      gap: ${desktop.gap};
      ${p.$width === "default" && `max-width: ${desktop.pageMax};`}
    `}
  }
`;
