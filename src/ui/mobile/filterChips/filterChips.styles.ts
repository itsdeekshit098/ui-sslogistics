import styled, { css } from "styled-components";
import { desktop, desktopType, phone, phoneType, space } from "../../tokens/tokens";
import { colorTransition, desktopText, onDesktop, onHover, phoneText, tapArea } from "../../styles/mixins";

export const Row = styled.div`
  @layer ui {
    display: flex;
    gap: 0.5rem;
    overflow-x: auto;
    /* Runs to the screen's edges so a chip can scroll in from the side. */
    margin-inline: calc(-1 * ${phone.gutter});
    padding-inline: ${phone.gutter};
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }

  /* Desktop: chips wrap onto a second line; nothing scrolls sideways. */
  ${onDesktop(css`
    flex-wrap: wrap;
    overflow: visible;
    margin-inline: 0;
    padding-inline: 0;
  `)}
`;

export const Chip = styled.button<{ $on: boolean }>`
  ${tapArea}
  @layer ui {
    flex: none;
    display: inline-flex;
    align-items: center;
    height: ${phone.chip};
    padding-inline: 0.875rem;
    border-radius: ${phone.radiusPill};
    ${phoneText(phoneType.secondary)}
    font-weight: 600;
    white-space: nowrap;
    border: 1px solid var(--border);
    background-color: var(--card);
    color: var(--foreground);
    cursor: pointer;
    ${(p) =>
      p.$on &&
      css`
        border-color: ${phone.navy};
        background-color: ${phone.navy};
        color: ${phone.onNavy};
        /* Navy is the dark page's own colour, so there the chip takes the
           primary colour to stand out. */
        &:is(.dark *) {
          border-color: var(--primary);
          background-color: var(--primary);
          color: var(--primary-foreground);
        }
      `}
    &:disabled {
      cursor: default;
      opacity: 0.6;
    }
    &:focus-visible {
      outline: 2px solid var(--ring);
      outline-offset: 2px;
    }
  }

  /* Desktop: a 36px box with a firm edge; the picked one is tinted blue. */
  ${(p) =>
    onDesktop(css`
      height: ${desktop.chip};
      padding-inline: ${space[3]};
      border-radius: ${desktop.radiusControl};
      ${desktopText(desktopType.strong)}
      ${colorTransition}
      &,
      &:is(.dark *) {
        border-color: ${p.$on ? "var(--primary)" : desktop.lineStrong};
        background-color: ${p.$on ? desktop.selected : desktop.raised};
        color: ${p.$on ? desktop.selectedForeground : desktop.neutralForeground};
      }
      ${onHover(css`
        &:not(:disabled) {
          border-color: var(--primary);
        }
      `)}
      &:focus-visible {
        outline: 3px solid ${desktop.selectedRing};
        outline-offset: 1px;
      }
    `)}
`;

/** The name and its count, from 768px. */
export const Words = styled.span`
  @layer ui {
    display: inline-flex;
    gap: 0.4375rem;
  }
`;

/** The number after the name, lighter than it. */
export const Count = styled.span`
  @layer ui {
    font-weight: 500;
    opacity: 0.78;
  }
`;
