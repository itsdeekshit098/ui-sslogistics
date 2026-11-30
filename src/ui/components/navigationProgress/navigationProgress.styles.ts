import styled from "styled-components";
import type { CSSProperties } from "react";
import { color, motion } from "../../tokens/tokens";

/** The thin rail fixed to the top edge, above everything. */
export const Rail = styled.div<{ $visible: boolean }>`
  @layer ui {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    z-index: 9999;
    pointer-events: none;
    opacity: ${(p) => (p.$visible ? 1 : 0)};
    transition: opacity ${motion.durationBase} ${motion.easing};
  }
`;

/*
 * The bar's width changes every ~120ms while loading, so it is passed as one
 * CSS custom property rather than generating a class per percentage.
 * A solid primary line: no gradient, no glow.
 */
export const Bar = styled.div.attrs<{ $progress: number }>((p) => ({
  style: { "--progress": `${p.$progress}%` } as CSSProperties,
}))<{ $progress: number; $done: boolean }>`
  @layer ui {
    height: 100%;
    width: var(--progress);
    background-color: ${color.primary};
    transition: width ${motion.duration} ${motion.easing};
  }
`;
