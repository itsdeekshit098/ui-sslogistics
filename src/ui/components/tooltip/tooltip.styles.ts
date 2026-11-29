import styled, { css } from "styled-components";
import type { CSSProperties } from "react";
import { color, fontSize, fontWeight, motion, shadow, zIndex } from "../../tokens/tokens";
import type { TooltipAppearance, TooltipSide, TooltipSize } from "./tooltip.types";

export const Trigger = styled.div`
  @layer ui {
    position: relative;
    display: inline-flex;
    max-width: 100%;
  }
`;

interface BubbleProps {
  $top: number;
  $left: number;
  $arrowOffset: number;
  $positioned: boolean;
  $appearance: TooltipAppearance;
  $size: TooltipSize;
  $maxWidth: number;
  $interactive: boolean;
}

const appearances: Record<TooltipAppearance, ReturnType<typeof css>> = {
  inverse: css`
    background-color: ${color.foreground};
    color: ${color.background};
  `,
  neutral: css`
    background-color: ${color.popover};
    color: ${color.popoverForeground};
    border: 1px solid ${color.popupBorder};
  `,
};

const sizes: Record<TooltipSize, ReturnType<typeof css>> = {
  sm: css`
    padding: 0.25rem 0.5rem;
    font-size: ${fontSize.xs};
  `,
  md: css`
    padding: 0.5rem 0.75rem;
    font-size: ${fontSize.xs};
  `,
  lg: css`
    padding: 0.75rem 1rem;
    font-size: ${fontSize.sm};
  `,
};

/*
 * The bubble's position changes on every scroll and resize, so it is passed as
 * CSS custom properties (the one place the library sets an inline style)
 * rather than as a new class for every pixel value.
 */
export const Bubble = styled.div.attrs<BubbleProps>((p) => ({
  style: {
    "--tip-top": `${p.$top}px`,
    "--tip-left": `${p.$left}px`,
    "--tip-arrow": `${p.$arrowOffset}px`,
    "--tip-max-width": `${p.$maxWidth}px`,
  } as CSSProperties,
}))<BubbleProps>`
  @layer ui {
    position: fixed;
    z-index: ${zIndex.popover};
    top: var(--tip-top);
    left: var(--tip-left);
    border-radius: 0.375rem;
    font-weight: ${fontWeight.medium};
    max-width: var(--tip-max-width);
    white-space: normal;
    word-wrap: break-word;
    pointer-events: ${(p) => (p.$interactive ? "auto" : "none")};
    box-shadow: ${shadow.md};
    transition:
      opacity ${motion.durationBase} ${motion.easing},
      transform ${motion.durationBase} ${motion.easing};
    opacity: ${(p) => (p.$positioned ? 1 : 0)};
    visibility: ${(p) => (p.$positioned ? "visible" : "hidden")};
    transform: translateY(${(p) => (p.$positioned ? "0" : "4px")});
    ${(p) => appearances[p.$appearance]}
    ${(p) => sizes[p.$size]}
  }
`;

/** The small rotated square pointing at the trigger. */
export const Beak = styled.div<{ $side: TooltipSide; $appearance: TooltipAppearance }>`
  @layer ui {
    position: absolute;
    width: 8px;
    height: 8px;
    transform: rotate(45deg);
    pointer-events: none;
    background-color: ${(p) => (p.$appearance === "neutral" ? color.popover : color.foreground)};

    ${(p) => {
      // The neutral bubble has a border; the arrow carries it on its two outer edges.
      const edge = `1px solid ${color.popupBorder}`;
      const bordered = p.$appearance === "neutral";
      switch (p.$side) {
        case "top":
          return css`
            bottom: -4px;
            left: var(--tip-arrow);
            margin-left: -4px;
            ${bordered && `border-right: ${edge}; border-bottom: ${edge};`}
          `;
        case "bottom":
          return css`
            top: -4px;
            left: var(--tip-arrow);
            margin-left: -4px;
            ${bordered && `border-left: ${edge}; border-top: ${edge};`}
          `;
        case "left":
          return css`
            right: -4px;
            top: var(--tip-arrow);
            margin-top: -4px;
            ${bordered && `border-right: ${edge}; border-top: ${edge};`}
          `;
        case "right":
          return css`
            left: -4px;
            top: var(--tip-arrow);
            margin-top: -4px;
            ${bordered && `border-left: ${edge}; border-bottom: ${edge};`}
          `;
      }
    }}
  }
`;
