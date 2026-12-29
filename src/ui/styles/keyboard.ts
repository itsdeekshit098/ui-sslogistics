import { css } from "styled-components";

/*
 * Keeping a sheet clear of the on-screen keyboard. The lengths come from
 * `useKeyboardRoom`; with no keyboard up none of this applies.
 */

/** The marker `<html>` carries while the keyboard is up. */
export const KEYBOARD_UP = ":root[data-keyboard]";
const TIGHT = ':root[data-keyboard="tight"]';

/** From the top of what is visible, below the clock, to the screen's bottom edge. */
const SHEET_ROOM = "calc(var(--visible-height) + var(--keyboard) - env(safe-area-inset-top) - 0.5rem)";

/**
 * A sheet fixed to the bottom of the screen. It stays there, and its own
 * background fills the space behind the keyboard, so what it holds ends where
 * the keyboard starts and the page never shows between the two.
 *
 * One with a search box takes all the room there is: a search that finds one
 * row must not shrink the sheet and drop the box behind the keyboard.
 */
export const aboveKeyboard = (important = false) => {
  const bang = important ? " !important" : "";
  return css`
    ${KEYBOARD_UP} & {
      max-height: ${SHEET_ROOM}${bang};
      padding-bottom: var(--keyboard)${bang};
    }
    ${KEYBOARD_UP} &:has(input[type="search"]) {
      height: ${SHEET_ROOM}${bang};
    }
    ${TIGHT} & {
      overflow-y: auto${bang};
    }
  `;
};

/**
 * A bar floating at the bottom of the page. An iPhone that pushes the page up
 * lifts it to just above the keyboard, over what is being filled in.
 */
export const awayWhileTyping = css`
  ${KEYBOARD_UP} & {
    visibility: hidden;
  }
`;

/** The sheet's scrolling part: when little room is left the whole sheet scrolls instead. */
export const bodyAboveKeyboard = css`
  ${TIGHT} & {
    flex: none;
    overflow: visible;
  }
`;
