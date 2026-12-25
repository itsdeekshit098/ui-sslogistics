import styled, { css } from "styled-components";
import { enterFrom } from "../../tokens/keyframes";
import { color, fontSize, fontWeight, layer, phoneType, radius, shadow, space } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { colorTransition, customScrollbar, onDesktop, playOnce } from "../../styles/mixins";
import { sheetBackdropMotion, sheetPanelMotion } from "../../styles/sheetMotion";
import { Button } from "../../components/button";

const fadeIn = enterFrom({ opacity: 0 });
const fromRight = enterFrom({ x: "100%" });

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
`;

/**
 * A right-hand drawer on desktop, a bottom sheet on phones. Declared `locked`
 * because these were inline styles, which a class could never override.
 */
export const Panel = styled.div`
  @layer utilities {
    && {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: ${layer.sheet};
      width: 100%;
      max-width: 22rem;
      display: flex;
      flex-direction: column;
      background-color: ${color.card};
      border-left: 1px solid ${color.border};
      border-top-left-radius: 1rem;
      border-bottom-left-radius: 1rem;
      box-shadow: ${shadow.xl};
      overflow: hidden;
      ${playOnce(fromRight)}

      ${media.phone} {
        ${sheetPanelMotion(true)}
      }

      /* Phones: a bottom sheet instead of a side drawer. */
      ${media.phone} {
        top: auto !important;
        left: 0 !important;
        max-width: 100% !important;
        max-height: 85dvh;
        border-left: 0 !important;
        border-top: 1px solid ${color.border};
        border-radius: ${radius.phoneSheet} ${radius.phoneSheet} 0 0 !important;
        padding-bottom: env(safe-area-inset-bottom);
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
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid ${color.border};
      /* On a phone the title strip is where the sheet is pulled down. */
      ${media.phone} {
        touch-action: none;
        padding: 0.75rem 1rem;
        border-bottom: 0;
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
    height: ${space[8]};
    width: ${space[8]};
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
      ${media.phone} {
        flex: 0 1 auto;
        margin: 0 1rem;
        padding: 1rem;
        border-radius: ${radius.phoneCard};
        background-color: ${color.card};
      }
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
    }
  }
`;

export const FooterButton = styled(Button)`
  @layer ui {
    flex: 1;

    &[data-ui="filter-drawer-clear"] {
      display: none;
    }
    ${media.phone} {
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
