import type { CSSProperties } from "react";
import styled, { css } from "styled-components";
import { keyframes } from "styled-components";
import { color, desktop, desktopType, fontSize, fontWeight, motion, phone, phoneType, radius, shadow, space, zIndex } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { toneColors, type Tone } from "../../styles/tone";
import { desktopText, locked, onHover, phoneText } from "../../styles/mixins";
import { aboveKeyboard, bodyAboveKeyboard, KEYBOARD_UP } from "../../styles/keyboard";
import { sheetBackdropMotion, sheetPanelMotion, sheetTiming } from "../../styles/sheetMotion";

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


const standInFade = keyframes`
  from { opacity: 0; }
`;

/** Holds a dialog and its backdrop; marks them while they slide away on a phone. No box of its own. */
export const SheetLayer = styled.div`
  @layer ui {
    display: contents;
  }

  /* A stand-in fades in where a sheet would rise (see \`standIn\`). */
  ${media.narrow} {
    &[data-sheet-stand-in] [data-ui="modal-content"] {
      animation: ${standInFade} ${sheetTiming.fadeIn} both !important;
    }
  }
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

    /* A tablet, or a phone on its side: the box sits in what the keyboard leaves. */
    ${KEYBOARD_UP} & {
      padding-top: calc(var(--visible-top) + 0.5rem);
      padding-bottom: calc(var(--keyboard) + 0.5rem);
    }

    /* Phone widths turn the dialog into a bottom sheet. */
    ${media.narrow} {
      align-items: flex-end !important;
      justify-content: center !important;
      padding: 0 !important;
      ${sheetBackdropMotion(true)}
    }

    ${media.desktop} {
      backdrop-filter: blur(3px);
      padding: ${p.$placement === "center" ? space[8] : "0"};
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
    /* It takes focus as it opens; the ring belongs on its fields and buttons. */
    outline: none;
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

    ${KEYBOARD_UP} & {
      max-height: calc(var(--visible-height) - 1rem);
    }
    :root[data-keyboard="tight"] & {
      overflow-y: auto;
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
      ${aboveKeyboard(true)}
      ${sheetPanelMotion(true)}

      /* Drag handle: pull the top of the sheet down to close it. */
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

      /* v2 design: the sheet is the page's grey, fields sit in white cards,
         the title is 20/700 with its line under it, and there is no rule
         between the parts. */
      background-color: ${color.background} !important;
      border-width: 0 !important;
      & [data-ui="modal-title"] {
        font-size: ${phoneType.sheetTitle.size} !important;
        line-height: ${phoneType.sheetTitle.leading} !important;
        font-weight: ${phoneType.sheetTitle.weight} !important;
        letter-spacing: -0.01em;
      }
      & > div:has(> [data-ui="modal-title"]) {
        touch-action: none;
        gap: 0.125rem !important;
        padding: 0.75rem 4rem 0.75rem 1rem !important;
      }
      & > div:has(> [data-ui="modal-title"]) > p {
        font-size: ${phoneType.secondary.size} !important;
        line-height: ${phoneType.secondary.leading} !important;
      }
    }

    /* Desktop: a white box on 10px corners; the shadow is its edge. */
    ${media.desktop} {
      max-width: var(--modal-max-width, 520px);
      &[data-placement="center"] {
        border-width: 0;
        max-height: calc(100dvh - 4rem);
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

    /* A 40px round close button on the sheet (24px on desktop is fine for a mouse). */
    ${media.narrow} {
      top: 1.375rem;
      right: 1rem;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 50%;
      background-color: ${color.card};
      opacity: 1;
      /* 40px to look at, 44px to touch. */
      &::after {
        content: "";
        position: absolute;
        inset: -0.125rem;
      }
      & svg {
        width: 1.25rem;
        height: 1.25rem;
      }
    }

    ${media.desktop} {
      top: ${space[4]};
      right: ${space[5]};
      width: ${space[9]};
      height: ${space[9]};
      padding: 0;
      border-radius: ${desktop.radiusControl};
      color: ${color.mutedForeground};
      opacity: 1;
      ${onHover(css`
        background-color: ${color.muted};
        color: ${color.foreground};
      `)}
      &:focus-visible {
        outline: 2px solid ${color.ring};
        outline-offset: 0;
      }
      & svg {
        width: 1.125rem;
        height: 1.125rem;
      }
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

    /* Clear of the close button at its right. */
    ${media.desktop} {
      gap: ${space[0.5]};
      padding: ${space[5]} 4.25rem ${space[3]} ${space[6]};
    }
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

    ${media.desktop} {
      ${desktopText(desktopType.dialog)}
      letter-spacing: 0;
    }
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

    ${media.desktop} {
      ${desktopText(desktopType.body)}
    }
  `)}
`;

export const Body = styled.div<{ $spaced?: boolean }>`
  ${locked(css`
    flex: 1;
    overflow-y: auto;
    /* Required for a flex child to shrink below its content size. */
    min-height: 0;
    padding: ${space[2]} ${space[6]} ${space[6]};
    ${bodyAboveKeyboard}

    /* The sheet's 16px edge, the fields in a white card (BodyCard). */
    ${media.narrow} {
      padding: 0 1rem 1rem !important;
    }

    /* The 4px above the first field keeps its focus ring from being cut. */
    ${media.desktop} {
      padding: ${space[1]} ${space[6]} ${space[6]};
      ${desktopText(desktopType.body)}
    }
  `)}
  /* A dialog that draws its own body spaces what it holds. */
  ${(p) => p.$spaced && css`
    ${media.desktop} {
      display: flex;
      flex-direction: column;
      gap: ${space[4]};
    }
  `}
`;

/**
 * The body's content. Nothing of its own on desktop; on a phone sheet, one
 * white card holding the fields, unless the form draws its own cards
 * (`data-ui="phone-card"` children), which then stack on the grey.
 */
export const BodyCard = styled.div`
  ${locked(css`
    display: contents;

    ${media.narrow} {
      display: block;
      padding: 1rem;
      border-radius: ${radius.phoneCard};
      background-color: ${color.card};

      &:empty {
        display: none;
      }
      &:has([data-ui="phone-card"]) {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 0;
        background-color: transparent;
      }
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
      padding: 0.75rem 1rem !important;
      border-top: 0;
      background-color: ${color.background};

      & button,
      & a {
        flex: 1 1 0;
        min-height: ${phone.btnMain};
        border-radius: ${phone.radiusPill};
        font-size: ${phoneType.row.size};
        font-weight: ${fontWeight.semibold};
      }
      /* Cancel is a quiet white pill; the action is the solid one. */
      & button[data-variant="outline"],
      & button[data-variant="secondary"],
      & button[data-variant="ghost"] {
        border-color: transparent;
        background-color: ${color.card};
      }
    }

    ${media.desktop} {
      gap: ${space[2]};
      padding: ${space[4]} ${space[6]};
      background-color: ${desktop.foot};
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

/** A live figure on the left of the footer, sharing the width with the button on a phone. */
export const FooterSummary = styled.div`
  ${locked(css`
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    min-width: 0;
    margin-right: auto;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  `)}
`;

export const FooterHeadline = styled.span`
  ${locked(css`
    ${phoneText(phoneType.row)}
    font-weight: 700;
    color: ${color.foreground};
  `)}
`;

export const FooterDetail = styled.span`
  ${locked(css`
    ${phoneText(phoneType.small)}
    font-weight: ${fontWeight.normal};
    color: ${color.mutedForeground};
  `)}
`;

/** The right-hand group of footer buttons. */
export const FooterEnd = styled.div`
  ${locked(css`
    display: flex;
    gap: ${space[3]};
    margin-left: auto;

    ${media.desktop} {
      gap: ${space[2]};
    }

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
