import styled from "styled-components";
import { animation, shimmer } from "../../tokens/keyframes";
import { color } from "../../tokens/tokens";

export const StyledSkeleton = styled.span<{
  $width: string;
  $height: string;
  $radius: string;
  $tone: "default" | "muted";
  $block: boolean;
  $center: boolean;
}>`
  @layer ui {
    display: ${(p) => (p.$block || p.$center ? "block" : "inline-block")};
    position: relative;
    overflow: hidden;
    width: ${(p) => p.$width};
    height: ${(p) => p.$height};
    border-radius: ${(p) => p.$radius};
    background-color: ${(p) => (p.$tone === "muted" ? color.muted : color.skeleton)};
    ${(p) => (p.$center ? "margin-inline: auto;" : "")}

    /* A band of light sweeping left to right. */
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, ${color.skeletonShine}, transparent);
      animation: ${shimmer} ${animation.shimmer};
    }

    @media (prefers-reduced-motion: reduce) {
      &::after {
        display: none;
      }
    }
  }
`;
