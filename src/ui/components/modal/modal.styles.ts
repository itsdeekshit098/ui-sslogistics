import type { CSSProperties } from "react";
import styled, { css } from "styled-components";
import { keyframes } from "styled-components";
import { color, fontSize, fontWeight, motion, radius, shadow, space, zIndex } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { toneColors, type Tone } from "../../styles/tone";
import { locked } from "../../styles/mixins";

/*
 * Everything here is `locked`: the modal's look used to be inline style, which
 * a caller's class could never override (callers adjust a modal with the
 * `style` prop, which still wins over all of this). The phone bottom-sheet
 * rules carry `!important` for the same reason: a caller's `style={{ maxWidth }}`
 * must not stop the sheet filling the screen.
 */

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
`;

const slideIn = keyframes`
  from { transform: translate3d(100%, 0, 0); }
`;

const slideInLeft = keyframes`
  from { transform: translate3d(-100%, 0, 0); }
`;

const sheetUp = keyframes`
  from { transform: translate3d(0, 100%, 0); }
`;

export const Overlay = styled.div<{ $nested: boolean; $placement: "center" | "right" | "left" }>`
  ${(p) => locked(css`
    position: fixed;
    inset: 0;
    z-index: ${p.$nested ? zIndex.modalNestedOverlay : zIndex.modalOverlay};
    display: flex;
    align-items: center;
    justify-content: ${{ center: "center", right: "flex-end", left: "flex-start" }[p.$placement]};
    /* Dark mode uses a darker overlay (0.75 vs 0.6) — dimming an already-dark
       page by the light-mode amount barely reads as "this is now background." */
    background-color: ${color.overlay};
    backdrop-filter: blur(4px);
    /* Keeps the modal off the screen edges on small screens. */
    padding: ${p.$placement === "center" ? space[4] : "0"};

    /* Phone widths turn the dialog into a bottom sheet. */
    ${media.narrow} {
      align-items: flex-end !important;
      justify-content: center !important;
      padding: 0 !important;
    }
  `)}
`;

export const Content = styled.div.attrs<{ $maxWidth?: string; $height?: string; style?: CSSProperties }>((p) => ({
  // Width and height reach the CSS through custom properties; a caller's own `style` still wins.
  style: { "--modal-max-width": p.$maxWidth, "--modal-height": p.$height, ...p.style } as unknown as CSSProperties,
}))`
  ${locked(css`
    position: relative;
    z-index: 50;
    width: 100%;
    max-width: var(--modal-max-width, 512px);
    height: var(--modal-height, auto);
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    border-radius: var(--modal-radius, 12px);
    border: 1px solid ${color.border};
    background-color: ${color.card};
    color: ${color.cardForeground};
    box-shadow: ${shadow.modal};
    overflow: hidden;
    animation: ${fadeIn} ${motion.durationBase} ${motion.easing};

    /* The full-size dialog fills the screen, leaving the overlay's edge padding. */
    &[data-size="full"] {
      height: 100%;
      max-height: 100%;
    }

    /* A side panel: full height, square on the edge it is attached to. */
    &[data-placement="right"] {
      height: 100dvh;
      max-height: 100dvh;
      border-radius: 0;
      border-width: 0 0 0 1px;
      animation: ${slideIn} 0.24s cubic-bezier(0.32, 0.72, 0, 1);
    }

    &[data-placement="left"] {
      height: 100dvh;
      max-height: 100dvh;
      border-radius: 0;
      border-width: 0 1px 0 0;
      animation: ${slideInLeft} 0.24s cubic-bezier(0.32, 0.72, 0, 1);
    }

    ${media.narrow} {
      /* Edge to edge: a caller's own width (some forms set 95vw for desktop)
         would otherwise leave a gap either side of the sheet. */
      width: 100% !important;
      max-width: 100% !important;
      max-height: 92dvh !important;
      border-radius: ${radius.phoneSheet} ${radius.phoneSheet} 0 0 !important;
      border-bottom: 0 !important;
      border-width: 1px 0 0 !important;
      height: var(--modal-height, auto) !important;
      padding-bottom: env(safe-area-inset-bottom);
      animation: ${sheetUp} 0.28s cubic-bezier(0.32, 0.72, 0, 1) !important;

      /* Drag handle */
      &::before {
        content: "";
        display: block;
        flex-shrink: 0;
        width: 2.5rem;
        height: 0.25rem;
        margin: 0.625rem auto 0;
        border-radius: 9999px;
        background: ${color.border};
      }

      /* Header: the Flutter sheet's 17px heavy title over a divider. */
      & [data-ui="modal-title"] {
        font-size: ${fontSize.phoneTitle} !important;
        font-weight: ${fontWeight.semibold} !important;
        line-height: 1.3 !important;
      }
      & > div:has(> [data-ui="modal-title"]) {
        padding: 0.5rem 3.5rem 0.75rem 1.25rem !important;
        border-bottom: 1px solid ${color.border};
        margin-bottom: 0.75rem;
      }
      /* A dialog with no body (e.g. sign-out) would show the header's divider
         and the footer's divider stacked; keep just the footer's. */
      & > div:has(> [data-ui="modal-title"]):has(+ [data-ui="modal-footer"]) {
        border-bottom-width: 0;
        margin-bottom: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      animation-duration: 1ms !important;
      animation-iteration-count: 1 !important;
    }
  `)}
`;

export const CloseButton = styled.button`
  ${locked(css`
    position: absolute;
    right: ${space[4]};
    top: ${space[4]};
    background: none;
    border: none;
    cursor: pointer;
    opacity: 0.7;
    padding: ${space[1]};
    border-radius: ${radius.xs};
    color: ${color.foreground};
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity ${motion.duration} ${motion.easing};
    z-index: 10;

    &:hover {
      opacity: 1;
    }

    /* 40px close target (24px on desktop is fine for a mouse) */
    ${media.narrow} {
      top: 0.75rem;
      right: 0.5rem;
      width: 2.5rem;
      height: 2.5rem;
    }
  `)}
`;

export const Header = styled.div`
  ${locked(css`
    display: flex;
    flex-direction: column;
    gap: ${space[1.5]};
    /* balanced bottom padding */
    padding: ${space[6]} ${space[6]} ${space[2]};
    text-align: left;
    flex-shrink: 0;
  `)}
`;

export const Title = styled.h2`
  ${locked(css`
    display: flex;
    align-items: center;
    gap: ${space[2]};
    font-size: ${fontSize.xl};
    font-weight: ${fontWeight.semibold};
    letter-spacing: -0.01em;
    line-height: 1;
    color: ${color.foreground};
    margin: 0;
  `)}
`;

/** The icon before a title, in the colour of the modal's tone. */
export const TitleIcon = styled.span<{ $tone: Tone }>`
  ${(p) => locked(css`
    display: inline-flex;
    flex-shrink: 0;
    color: ${toneColors[p.$tone].accent};
  `)}
`;

export const Description = styled.p`
  ${locked(css`
    font-size: ${fontSize.sm};
    color: ${color.mutedForeground};
    margin: 0;
  `)}
`;

export const Body = styled.div`
  ${locked(css`
    flex: 1;
    overflow-y: auto;
    /* Required for a flex child to shrink below its content size. */
    min-height: 0;
    padding: ${space[2]} ${space[6]} ${space[6]};

    /* The same 20px edge as the sheet's title and buttons. */
    ${media.narrow} {
      padding-inline: 1.25rem !important;
    }
  `)}
`;

export const Footer = styled.div`
  ${locked(css`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    gap: ${space[3]};
    padding: ${space[3]};
    flex-shrink: 0;
    flex-wrap: wrap;
    /* A shelf for the actions, apart from the body. */
    background-color: ${color.muted};
    border-top: 1px solid ${color.border};

    /* Full-width, thumb-sized footer buttons */
    /* One surface with the sheet (a grey shelf made Cancel a dark block in
       dark mode), and the same 20px edge as the fields above. */
    ${media.narrow} {
      padding: 0.75rem 1.25rem !important;
      border-top: 1px solid ${color.border};
      background-color: ${color.card};

      & > button,
      & > a {
        flex: 1 1 0;
        min-height: 3rem;
        font-size: ${fontSize.phoneBody};
        font-weight: ${fontWeight.semibold};
      }
    }
  `)}
`;


export const FooterStart = styled.div`
  ${locked(css`
    display: flex;
    align-items: center;
    gap: ${space[2]};
    margin-right: auto;
  `)}
`;

/** The right-hand group of footer buttons. */
export const FooterEnd = styled.div`
  ${locked(css`
    display: flex;
    gap: ${space[3]};
    margin-left: auto;

    ${media.narrow} {
      flex: 1 1 100%;
      & > button,
      & > a {
        flex: 1 1 0;
      }
    }
  `)}
`;

/** Space under the error banner that sits above the body's content. */
export const ErrorSlot = styled.div`
  ${locked(css`
    margin-bottom: ${space[3]};
  `)}
`;
