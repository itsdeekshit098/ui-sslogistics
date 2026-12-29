import styled from "styled-components";
import { color, layer, phoneType, radius, shadow, space, zIndex } from "../../tokens/tokens";
import { colorTransition, customScrollbar } from "../../styles/mixins";
import { aboveKeyboard, bodyAboveKeyboard } from "../../styles/keyboard";
import { sheetBackdropMotion, sheetPanelMotion } from "../../styles/sheetMotion";

/** Holds the backdrop and the sheet; marks them while they slide away. No box of its own. */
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
    &[data-over-modal] {
      z-index: ${zIndex.modalNestedOverlay};
    }
    background-color: ${color.overlay};
    backdrop-filter: blur(2px);
    ${sheetBackdropMotion()}
  }
`;

export const Panel = styled.div`
  @layer ui {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    z-index: ${layer.sheet};
    &[data-over-modal] {
      z-index: ${zIndex.modalNestedOverlay};
    }
    display: flex;
    max-height: 92dvh;
    flex-direction: column;
    outline-style: none;
    border-top-left-radius: ${radius.phoneSheet};
    border-top-right-radius: ${radius.phoneSheet};
    /* The page colour, with white cards on it (the v2 sheet look). */
    background-color: ${color.background};
    color: ${color.cardForeground};
    box-shadow: ${shadow.xl};
    padding-bottom: env(safe-area-inset-bottom);
    ${aboveKeyboard()}
    ${sheetPanelMotion()}
  }
`;

export const HandleRow = styled.div`
  @layer ui {
    touch-action: none;
    display: flex;
    justify-content: center;
    padding-block: ${space[2.5]};
  }
`;

export const Handle = styled.span`
  @layer ui {
    height: ${space[1]};
    width: ${space[10]};
    border-radius: 9999px;
    background-color: ${color.border};
  }
`;

export const Header = styled.div`
  @layer ui {
    touch-action: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${space[3]};
    padding: 0 ${space[4]} ${space[2]};
  }
`;

/** 20/700 (decision 0030). */
export const Title = styled.div`
  @layer ui {
    min-width: 0;
    flex: 1;
    font-size: ${phoneType.sheetTitle.size};
    line-height: ${phoneType.sheetTitle.leading};
    font-weight: ${phoneType.sheetTitle.weight};
  }
`;

export const CloseButton = styled.button`
  @layer ui {
    display: flex;
    height: ${space[10]};
    width: ${space[10]};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: 9999px;
    background-color: ${color.card};
    color: ${color.foreground};
    ${colorTransition}

    @media (hover: hover) {
      &:hover {
        background-color: ${color.muted};
        color: ${color.foreground};
      }
    }

    &:focus-visible {
      outline-style: none;
      box-shadow: 0 0 0 2px ${color.ring};
    }
  }
`;

export const Body = styled.div`
  @layer ui {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    /* The 4px above the first field keeps its focus ring from being cut. */
    padding: ${space[1]} ${space[4]} ${space[4]};
    ${customScrollbar}
    ${bodyAboveKeyboard}
  }
`;


/** Buttons pinned under the sheet's scrolling body. */
export const Footer = styled.div`
  @layer ui {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: ${space[2.5]};
    padding: ${space[3]} ${space[4]};
  }
`;

/** A quiet line under the title ("Medchal · 98480 11001"). */
export const Description = styled.div`
  @layer ui {
    margin-top: ${space[0.5]};
    font-size: ${phoneType.secondary.size};
    line-height: ${phoneType.secondary.leading};
    font-weight: 400;
    color: ${color.mutedForeground};
  }
`;
