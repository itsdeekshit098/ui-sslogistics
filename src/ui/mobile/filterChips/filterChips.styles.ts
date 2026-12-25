import styled, { css } from "styled-components";
import { phone, phoneType } from "../../tokens/tokens";
import { phoneText, tapArea } from "../../styles/mixins";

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
`;
