import styled, { css } from "styled-components";
import { color, control, desktop, fontWeight, radius, space } from "../../tokens/tokens";
import { colorTransition, focusRing, onDesktop, onHover, onPhone, text } from "../../styles/mixins";
import type { FieldSize } from "./input.types";

/** Shared by Input and Textarea: the look of a single text field. */
export const fieldStyles = css`
  display: flex;
  width: 100%;
  border-radius: ${radius.input};
  border-width: 1px;
  border-style: solid;
  border-color: ${color.input};
  background-color: ${color.background};
  padding-inline: ${space[3]};
  padding-block: ${space[2]};
  ${text("base")}

  ${colorTransition}

  &::placeholder {
    color: ${color.placeholderForeground};
  }

  ${onHover(css`
    &:not(:disabled):not(:focus-visible) {
      border-color: ${color.mutedForeground};
    }
  `)}

  &:focus-visible {
    ${focusRing}
  }

  /* A FormField marks a control with an error aria-invalid. */
  &[aria-invalid="true"] {
    border-color: ${color.destructive};

    &:focus-visible {
      box-shadow:
        0 0 0 2px ${color.background},
        0 0 0 4px ${color.destructive};
    }
  }

  &:disabled {
    cursor: not-allowed;
    background-color: ${color.muted};
    border-color: ${color.border};
    color: ${color.mutedForeground};
  }
`;

/** From 768px a field is white (the page's own colour in dark) and what is typed stands out from its label. */
export const desktopField = css`
  &:not(:disabled):not(:has(input:disabled)) {
    background-color: ${desktop.field};
  }
  font-weight: ${fontWeight.medium};
  &::placeholder {
    font-weight: ${fontWeight.normal};
  }
`;

/** Only added when a size is asked for. Goes after the phone/desktop rules so it wins over them. */
const sizeStyles = (p: { $fieldSize?: FieldSize }) =>
  p.$fieldSize &&
  p.$fieldSize !== "default" &&
  css`
    height: ${p.$fieldSize === "sm" ? control.heightSm : control.heightLg};

    ${onDesktop(css`
      height: ${p.$fieldSize === "sm" ? control.heightSm : control.heightLg};
    `)}
  `;

export const StyledInput = styled.input<{ $fieldSize?: FieldSize }>`
  @layer ui {
    ${fieldStyles}
    height: ${control.heightLg};

    &::file-selector-button {
      border-style: solid;
      border-width: 0;
      background-color: transparent;
      ${text("sm")}
      font-weight: ${fontWeight.medium};
    }
  }

  /* Phones fill the field with the card colour, like the Flutter app. */
  ${onPhone(css`
    background-color: ${color.card};
  `)}

  /* Desktop fields are a little shorter and set in 14px. */
  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
    ${desktopField}
  `)}

  ${sizeStyles}
`;


/*
 * A field with a prefix, suffix, icons, a clear button or a spinner: the box
 * draws the border, focus ring and error colour, and the input inside it is
 * bare. Same size and colours as a plain Input.
 */
export const InputBox = styled.div<{ $disabled: boolean; $fieldSize?: FieldSize }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[2]};
    width: 100%;
    height: ${control.heightLg};
    border-radius: ${radius.input};
    border: 1px solid ${color.input};
    background-color: ${color.background};
    padding-inline: ${space[3]};
    ${text("base")}
    color: ${color.foreground};
    cursor: text;
    ${colorTransition}

    ${onHover(css`
      &:not(:has(input:disabled)):not(:has(input:focus-visible)) {
        border-color: ${color.mutedForeground};
      }
    `)}

    &:has(input:focus-visible) {
      ${focusRing}
    }

    &:has(input[aria-invalid="true"]) {
      border-color: ${color.destructive};

      &:has(input:focus-visible) {
        box-shadow:
          0 0 0 2px ${color.background},
          0 0 0 4px ${color.destructive};
      }
    }

    ${(p) =>
      p.$disabled &&
      css`
        cursor: not-allowed;
        background-color: ${color.muted};
        border-color: ${color.border};
        color: ${color.mutedForeground};
      `}
  }

  ${onPhone(css`
    background-color: ${color.card};
  `)}

  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
    ${desktopField}
  `)}

  ${sizeStyles}
`;

export const InnerInput = styled.input<{ $ownClear?: boolean }>`
  @layer ui {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    padding: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    outline: none;

    &::placeholder {
      color: ${color.placeholderForeground};
      font-weight: ${fontWeight.normal};
    }

    &:disabled {
      cursor: not-allowed;
    }

    /* A type="search" field has the browser's own ×; ours replaces it. */
    ${(p) =>
      p.$ownClear &&
      css`
        &::-webkit-search-cancel-button {
          display: none;
        }
      `}
  }
`;

/**
 * An icon, a spinner, or prefix/suffix text (`$text`, which is muted).
 * `$leadingIcon` sits 12px from the field's outer edge (the border is inside
 * that), level with the Combobox's icon.
 */
export const Adornment = styled.span<{ $text?: boolean; $leadingIcon?: boolean }>`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: ${color.mutedForeground};
    ${(p) => p.$leadingIcon && "margin-inline: -1px 1px;"}
    ${(p) =>
      p.$text &&
      css`
        white-space: nowrap;
      `}
  }
`;

export const ClearButton = styled.button`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: ${space[6]};
    height: ${space[6]};
    border: 0;
    padding: 0;
    border-radius: ${radius.base};
    background: transparent;
    color: ${color.mutedForeground};
    cursor: pointer;
    ${colorTransition}

    ${onHover(css`
      background-color: ${color.secondary};
      color: ${color.foreground};
    `)}

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px ${color.ring};
    }
  }
`;
