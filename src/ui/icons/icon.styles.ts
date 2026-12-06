import styled, { css } from "styled-components";
import { onPhone } from "../styles/mixins";

/**
 * The `<svg>` every icon draws. Its `width`/`height` attributes hold the size
 * in px, which is what desktop shows. On a phone the page's root font size is
 * 80% (see `globals.css`), and the icon follows it: the size is restated in
 * rem, so a 16px icon draws at 16px on desktop and 12.8px on a phone, in step
 * with the text beside it. A caller's own CSS width still wins over this.
 */
export const IconSvg = styled.svg<{ $size: number }>`
  ${onPhone(css<{ $size: number }>`
    width: ${({ $size }) => $size / 16}rem;
    height: ${({ $size }) => $size / 16}rem;
  `)}
`;
