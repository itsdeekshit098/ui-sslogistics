import styled, { css } from "styled-components";
import { enterFrom } from "../../tokens/keyframes";
import { color, desktop, desktopType, fontSize, fontWeight, layer, phoneType, radius, shadow, space, zIndex } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { colorTransition, customScrollbar, desktopText, onDesktop, playOnce } from "../../styles/mixins";
import { aboveKeyboard, bodyAboveKeyboard, KEYBOARD_UP } from "../../styles/keyboard";
import { sheetBackdropMotion, sheetPanelMotion } from "../../styles/sheetMotion";
import { Button } from "../../components/button";

const fadeIn = enterFrom({ opacity: 0 });

/** Holds the backdrop and the drawer; marks them while they slide away on a phone. No box of its own. */
export const Layer = styled.div`
  @layer ui {
    display: contents;
  }
`;

export const Backdrop = styled.div`
  @layer ui {
    position: fixed;
    inset: 0;
    z-index: ${layer.sheetBackdrop};
    background-color: ${color.overlay};
    backdrop-filter: blur(2px);
    ${playOnce(fadeIn)}
    ${media.phone} {
      ${sheetBackdropMotion()}
    }
  }

  /* Over the menu and its round button, like a Modal. */
  ${onDesktop(css`
    z-index: ${zIndex.modalOverlay};
  `)}
`;

/**
 * A pop-up in the middle of the page on desktop, a bottom sheet on phones. Declared `locked`
 * because these were inline styles, which a class could never override.
 */
export const Panel = styled.div`
  @layer utilities {
    && {
      position: fixed;
      inset: 0;
      z-index: ${zIndex.modalOverlay};
      width: calc(100% - 4rem);
      max-width: 45rem;
      height: fit-content;
      max-height: calc(100dvh - 4rem);
      margin: auto;
      display: flex;
      flex-direction: column;
      background-color: ${color.card};
      border-radius: ${desktop.radiusCard};
      box-shadow: ${shadow.xl};
      overflow: hidden;
      outline: none;
      ${playOnce(fadeIn)}

      /* A tablet: in the middle of what the keyboard leaves. */
      ${media.desktop} {
        ${KEYBOARD_UP} & {
          top: var(--visible-top);
          bottom: var(--keyboard);
          max-height: calc(var(--visible-height) - 1rem);
        }
        :root[data-keyboard="tight"] & {
          overflow-y: auto;
        }
      }

      ${media.phone} {
        ${sheetPanelMotion(true)}
      }

      /* Phones: a bottom sheet instead of a side drawer. */
      ${media.phone} {
        z-index: ${layer.sheet};
        top: auto !important;
        left: 0 !important;
        width: 100%;
        height: auto;
        margin: 0;
        max-width: 100% !important;
        max-height: 85dvh;
        border-radius: ${radius.phoneSheet} ${radius.phoneSheet} 0 0 !important;
        padding-bottom: env(safe-area-inset-bottom);
        ${aboveKeyboard()}
        /* Like every other phone sheet: the page's grey, a drag handle, the
           fields in a white card, no rules between the parts. */
        background-color: ${color.background};
        border-top: 0;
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
      }
    }
  }
`;

export const Header = styled.div`
  @layer utilities {
    && {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: ${space[4]} ${space[5]} ${space[3]} ${space[6]};
      /* On a phone the title strip is where the sheet is pulled down. */
      ${media.phone} {
        touch-action: none;
        padding: 0.75rem 1rem;
      }
    }
  }
`;

export const Title = styled.span`
  @layer utilities {
    && {
      font-size: ${fontSize.xl};
      font-weight: ${fontWeight.semibold};
      letter-spacing: -0.01em;
      ${media.phone} {
        font-size: ${phoneType.sheetTitle.size};
        line-height: ${phoneType.sheetTitle.leading};
        font-weight: ${phoneType.sheetTitle.weight};
      }
      ${media.desktop} {
        ${desktopText(desktopType.dialog)}
        letter-spacing: 0;
      }
    }
  }
`;

export const CloseButton = styled.button`
  @layer ui {
    display: flex;
    height: ${space[10]};
    width: ${space[10]};
    align-items: center;
    justify-content: center;
    border-radius: ${radius.base};
    color: ${color.mutedForeground};
    ${colorTransition}

    @media (hover: hover) {
      &:hover {
        background-color: ${color.muted};
        color: ${color.foreground};
      }
    }
  }

  ${onDesktop(css`
    height: ${space[9]};
    width: ${space[9]};
    border-radius: ${desktop.radiusControl};
    &:focus-visible {
      outline: 2px solid ${color.ring};
    }
  `)}

  /* The same 40px round white × as the other phone sheets. */
  ${media.phone} {
    position: relative;
    border-radius: 50%;
    background-color: ${color.card};
    color: ${color.foreground};
    /* 40px to look at, 44px to touch. */
    &::after {
      content: "";
      position: absolute;
      inset: -0.125rem;
    }
  }
`;

export const Body = styled.div`
  @layer utilities {
    && {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      ${customScrollbar}

      /* Three fields to a row; a heading, or anything marked "wide", takes a row of its own. */
      ${media.desktop} {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr));
        align-items: start;
        gap: ${space[4]};
        padding: ${space[1]} ${space[6]} ${space[6]};
        & > :is(h3, [data-wide]) {
          grid-column: 1 / -1;
        }
      }
      ${media.phone} {
        flex: 0 1 auto;
        margin: 0 1rem;
        padding: 1rem;
        border-radius: ${radius.phoneCard};
        background-color: ${color.card};
      }
      ${bodyAboveKeyboard}
    }
  }
`;

export const Footer = styled.div`
  @layer utilities {
    && {
      display: flex;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid ${color.border};
      ${media.phone} {
        padding: 1rem;
        border-top: 0;
      }
      ${media.desktop} {
        justify-content: flex-end;
        gap: ${space[2]};
        padding: ${space[4]} ${space[6]};
        background-color: ${desktop.foot};
      }
    }
  }
`;

export const FooterButton = styled(Button)`
  @layer ui {
    ${media.desktop} {
      &[data-ui="filter-drawer-clear"] {
        margin-right: auto;
        color: ${color.mutedForeground};
      }
    }
    ${media.phone} {
      flex: 1;

      &[data-ui="filter-drawer-close"] {
        display: none;
      }
      &[data-ui="filter-drawer-clear"] {
        display: inline-flex;
        /* The white pill other sheets use for their second button. */
        background-color: ${color.card};
        border-color: transparent;
      }
    }
  }
`;
