import styled, { css } from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { phoneText } from "../../styles/mixins";
import { awayWhileTyping } from "../../styles/keyboard";

/**
 * A floating navy pill on the page's edges, above the home indicator. Its
 * offset (`--m-nav-offset`) and the room the page leaves for it
 * (`--m-bottom-nav`) are set in globals.css from the same tokens.
 */
export const Bar = styled.nav<{ $columns: number }>`
  @layer ui {
    position: fixed;
    left: ${phone.navInset};
    right: ${phone.navInset};
    bottom: var(--m-nav-offset, ${phone.navBottom});
    /* Above the More screen (36) and the top bar (35); under sheets (40) and dialogs. */
    z-index: 37;
    display: grid;
    grid-template-columns: repeat(${(p) => p.$columns}, minmax(0, 1fr));
    align-items: center;
    height: ${phone.navHeight};
    padding: 0 0.25rem;
    border: 1px solid ${phone.navBorder};
    border-radius: ${phone.navRadius};
    background-color: ${phone.navBg};
    box-shadow: ${phone.navShadow};
    ${awayWhileTyping}
    ${media.tinyPhone} {
      left: ${phone.navInsetNarrow};
      right: ${phone.navInsetNarrow};
    }
  }
`;

export const Tab = styled.a<{ $active: boolean }>`
  @layer ui {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1875rem;
    min-width: 0;
    height: ${phone.navTabHeight};
    margin: 0 0.125rem;
    padding: 0;
    border: 0;
    border-radius: ${phone.navTabRadius};
    background: transparent;
    font: inherit;
    ${phoneText(phoneType.nav)}
    color: ${phone.navFg};
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color var(--motion-fast) var(--motion-ease);
    ${(p) =>
      p.$active &&
      css`
        background-color: ${phone.navActive};
        color: ${phone.navFgActive};
      `}
    &:focus-visible {
      outline: 2px solid ${phone.navFgActive};
      outline-offset: -2px;
    }
    ${media.tinyPhone} {
      font-size: ${phoneType.navNarrow.size};
      letter-spacing: -0.0125rem;
    }
  }
`;

/** One line, never cut: labels are short words, and shrink under 340px. */
export const TabLabel = styled.span`
  @layer ui {
    max-width: 100%;
    white-space: nowrap;
  }
`;

export const TabIcon = styled.span`
  @layer ui {
    display: flex;
    height: 1.375rem;
    align-items: center;
  }
`;

export const Count = styled.b`
  @layer ui {
    position: absolute;
    top: 0.25rem;
    left: calc(50% + 0.375rem);
    display: flex;
    min-width: 1.125rem;
    height: 1.125rem;
    align-items: center;
    justify-content: center;
    padding: 0 0.3125rem;
    border: 2px solid ${phone.navBg};
    border-radius: ${phone.radiusPill};
    background-color: ${color.destructive};
    color: ${color.destructiveForeground};
    font-size: ${phoneType.label.size};
    line-height: 1;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
`;

export const CentreCell = styled.div`
  @layer ui {
    display: flex;
    justify-content: center;
  }
`;

/** The raised "+": a blue rounded square with a ring in the page's colour. */
export const Centre = styled.a`
  @layer ui {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: ${phone.fabSize};
    height: ${phone.fabSize};
    margin-top: ${phone.fabLift};
    padding: 0;
    border: ${phone.fabRing} solid ${color.background};
    border-radius: ${phone.fabRadius};
    background-color: ${phone.fabBg};
    color: ${phone.fabFg};
    box-shadow: ${phone.fabShadow};
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform var(--motion-fast) var(--motion-ease);
    &:active {
      transform: scale(0.96);
    }
    &[aria-expanded="true"] svg {
      transform: rotate(45deg);
    }
    & svg {
      transition: transform var(--motion-base) var(--motion-ease);
    }
    &:focus-visible {
      outline: 2px solid ${phone.navFgActive};
      outline-offset: 2px;
    }
  }
`;
