import styled, { keyframes } from "styled-components";
import { color } from "../../tokens/tokens";

const travel = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
`;

/**
 * A 2px line under a bar while data on screen is being refreshed: the old
 * rows stay readable. The same blue line the web shows between pages.
 */
export const Rail = styled.div`
  @layer ui {
    position: relative;
    height: 2px;
    flex-shrink: 0;
    overflow: hidden;
    background-color: color-mix(in oklab, ${color.primary} 15%, transparent);
  }
`;

export const Bar = styled.span`
  @layer ui {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: 40%;
    background-color: ${color.primary};
    animation: ${travel} 1.1s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) {
      width: 64%;
      animation: none;
    }
  }
`;
