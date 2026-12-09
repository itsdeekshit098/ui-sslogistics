import { css, keyframes } from "styled-components";

/*
 * How a phone sheet moves (Modal on a phone, BottomSheet, FilterDrawer on a phone).
 *
 * - Opening: it rises with a fast start and a long, soft landing, so it feels
 *   light rather than mechanical; the backdrop fades in under it.
 * - Closing: it falls a little quicker than it rose, picking up speed as it
 *   leaves, and the backdrop fades out with it. The sheet is kept on screen
 *   for that time as a still copy (`useSheetExit`) instead of vanishing.
 * - Dragging: pulled down by its top edge it follows the finger
 *   (`--sheet-drag`); let go far or fast enough and it closes from where it
 *   is, otherwise it springs back.
 * - Reduced motion: no travel at all.
 */

/** How long the closing slide takes; the sheet stays mounted this long. */
export const SHEET_EXIT_MS = 240;

export const sheetTiming = {
  enter: "440ms cubic-bezier(0.32, 0.72, 0, 1)",
  exit: `${SHEET_EXIT_MS}ms cubic-bezier(0.3, 0, 0.8, 0.15)`,
  settle: "360ms cubic-bezier(0.32, 0.72, 0, 1)",
  fadeIn: "300ms ease-out",
} as const;

const rise = keyframes`
  from { transform: translate3d(0, 100%, 0); }
`;
const fall = keyframes`
  to { transform: translate3d(0, 100%, 0); }
`;
const fadeIn = keyframes`
  from { opacity: 0; }
`;
const fadeOut = keyframes`
  to { opacity: 0; }
`;

/** The marker a closing sheet's layer carries, and that the rules below key on. */
export const CLOSING = '[data-sheet-closing="true"]';

/**
 * The sheet itself. `important` for the Modal, whose phone rules must beat a
 * caller's own style.
 */
export const sheetPanelMotion = (important = false) => {
  const bang = important ? " !important" : "";
  return css`
    animation: ${rise} ${sheetTiming.enter} both${bang};
    translate: 0 var(--sheet-drag, 0px);
    ${CLOSING} & {
      animation: ${fall} ${sheetTiming.exit} forwards${bang};
      pointer-events: none;
    }
    &[data-sheet-settling="true"] {
      transition: translate ${sheetTiming.settle};
    }
    @media (prefers-reduced-motion: reduce) {
      animation-duration: 1ms${bang};
      &[data-sheet-settling="true"] {
        transition: none;
      }
    }
  `;
};

/** The dimmed page behind it. */
export const sheetBackdropMotion = (important = false) => {
  const bang = important ? " !important" : "";
  return css`
    animation: ${fadeIn} ${sheetTiming.fadeIn} both${bang};
    ${CLOSING} & {
      animation: ${fadeOut} ${sheetTiming.exit} forwards${bang};
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      animation-duration: 1ms${bang};
    }
  `;
};
