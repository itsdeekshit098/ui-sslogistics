import styled, { css } from "styled-components";
import * as SelectPrimitive from "@radix-ui/react-select";
import { enterFrom, exitTo } from "../../tokens/keyframes";
import {
  color,
  control,
  desktop,
  fontWeight,
  motion,
  radius,
  shadow,
  space,
  zIndex,
} from "../../tokens/tokens";
import { colorTransition, focusRing, onDesktop, onHover, onPhone, playOnce, text } from "../../styles/mixins";
import { ChevronDownIcon } from "../../icons";
import type { FieldSize } from "../input";

// ─── Trigger ─────────────────────────────────────────────────────────────────

export const Trigger = styled(SelectPrimitive.Trigger)<{ $fieldSize?: FieldSize }>`
  @layer ui {
    display: flex;
    /* Same height, padding and type as Input, so a Select sits flush beside one. */
    height: ${control.heightLg};
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: ${space[2]};
    border-radius: ${radius.input};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.input};
    background-color: ${color.background};
    padding-inline: ${space[3]};
    padding-block: ${space[2]};
    ${text("base")}
    color: ${color.foreground};
    text-align: left;
    cursor: pointer;
    ${colorTransition}

    &[data-placeholder] {
      color: ${color.placeholderForeground};
    }

    ${onHover(css`
      &:not(:disabled):not(:focus-visible):not([data-state="open"]) {
        border-color: ${color.mutedForeground};
      }
    `)}

    &:focus-visible {
      ${focusRing}
    }

    &[data-state="open"] {
      border-color: ${color.mutedForeground};
    }

    /* The arrow turns over while the list is open. */
    &[data-state="open"] > svg {
      rotate: 180deg;
    }

    /* Looks like a disabled Input. */
    &:disabled {
      cursor: not-allowed;
      background-color: ${color.muted};
      border-color: ${color.border};
      color: ${color.mutedForeground};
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

    /* The selected value is one line, ellipsised. */
    & > span {
      min-width: 0;
      overflow: hidden;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      text-align: left;
    }
  }

  /* Phones fill the field with the card colour, like Input and the Flutter app.
     A long value wraps and the field grows, since a phone cuts nothing off. */
  ${onPhone(css`
    background-color: ${color.card};
    height: auto;
    min-height: ${control.heightLg};

    & > span {
      -webkit-line-clamp: unset;
    }
  `)}

  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    &:not(:disabled) {
      background-color: ${desktop.field};
    }
    &[data-placeholder] {
      font-weight: ${fontWeight.normal};
    }
  `)}

  ${(p) => p.$fieldSize === "sm" && `height: ${control.heightSm};`}
  ${(p) => p.$fieldSize === "lg" && `height: ${control.heightLg};`}
`;

/** Holds `icon` beside the value. */
export const TriggerValue = styled.div`
  @layer ui {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: ${space[2]};
  }
`;

export const TriggerIcon = styled.i`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    color: ${color.mutedForeground};
  }
`;

export const TriggerChevron = styled(ChevronDownIcon)`
  @layer ui {
    flex-shrink: 0;
    color: ${color.mutedForeground};
    transition: rotate ${motion.duration} ${motion.easing};
  }
`;

// ─── Scroll buttons ──────────────────────────────────────────────────────────

const scrollButton = css`
  display: flex;
  cursor: default;
  align-items: center;
  justify-content: center;
  padding-block: ${space[1]};
`;

export const ScrollUp = styled(SelectPrimitive.ScrollUpButton)`
  @layer ui {
    ${scrollButton}
  }
`;

export const ScrollDown = styled(SelectPrimitive.ScrollDownButton)`
  @layer ui {
    ${scrollButton}
  }
`;

// ─── Popover ─────────────────────────────────────────────────────────────────

const SCALE = 0.95;
// The popover grows from the side it opened toward, and fades/zooms out on close.
const enter = {
  bottom: enterFrom({ opacity: 0, scale: SCALE, y: "-0.5rem" }),
  top: enterFrom({ opacity: 0, scale: SCALE, y: "0.5rem" }),
  left: enterFrom({ opacity: 0, scale: SCALE, x: "0.5rem" }),
  right: enterFrom({ opacity: 0, scale: SCALE, x: "-0.5rem" }),
};
const exit = exitTo({ opacity: 0, scale: SCALE });

export const Content = styled(SelectPrimitive.Content)<{
  $position: "popper" | "item-aligned";
  $matchTriggerWidth: boolean;
  $maxHeight?: number;
}>`
  @layer ui {
    position: relative;
    z-index: ${zIndex.popover};
    max-height: ${(p) => (p.$maxHeight ? `${p.$maxHeight}px` : "24rem")};
    min-width: 8rem;
    overflow: hidden;
    /* The same list surface as Combobox. */
    border-radius: ${radius.base};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.popupBorder};
    background-color: ${color.background};
    color: ${color.foreground};
    box-shadow: ${shadow.md};

    &[data-state="open"][data-side="bottom"] {
      ${playOnce(enter.bottom)}
    }
    &[data-state="open"][data-side="top"] {
      ${playOnce(enter.top)}
    }
    &[data-state="open"][data-side="left"] {
      ${playOnce(enter.left)}
    }
    &[data-state="open"][data-side="right"] {
      ${playOnce(enter.right)}
    }
    &[data-state="closed"] {
      ${playOnce(exit)}
    }

    ${(p) =>
      p.$matchTriggerWidth &&
      css`
        width: var(--radix-select-trigger-width);
        min-width: var(--radix-select-trigger-width);
      `}
  }

  ${onDesktop(css`
    background-color: ${color.popover};
    box-shadow: ${desktop.menuShadow};
  `)}
`;

export const Viewport = styled(SelectPrimitive.Viewport)<{
  $position: "popper" | "item-aligned";
  $compact: boolean;
}>`
  @layer ui {
    ${(p) =>
      p.$compact
        ? css`
            padding-inline: 0;
            padding-block: ${space[0.5]};
            & > * + * {
              margin-top: ${space[0.5]};
            }
          `
        : css`
            padding: ${space[1]};
            & > * + * {
              margin-top: ${space[1]};
            }
          `}

    ${(p) =>
      p.$position === "popper" &&
      css`
        height: var(--radix-select-trigger-height);
        width: 100%;
        min-width: var(--radix-select-trigger-width);
      `}
  }
`;

// ─── Items ───────────────────────────────────────────────────────────────────

export const Label = styled(SelectPrimitive.Label)`
  @layer ui {
    padding-block: ${space[1.5]};
    padding-left: ${space[8]};
    padding-right: ${space[2]};
    ${text("sm")}
    font-weight: ${fontWeight.semibold};
  }
`;

export const Item = styled(SelectPrimitive.Item)<{ $hideIndicator: boolean; $compact: boolean }>`
  @layer ui {
    position: relative;
    display: flex;
    min-height: ${space[11]};
    width: 100%;
    cursor: default;
    user-select: none;
    align-items: center;
    border-radius: calc(${radius.input} - 1px);
    padding-block: ${space[2]};
    padding-left: ${space[3]};
    padding-right: ${(p) => (p.$hideIndicator ? space[3] : space[9])};
    ${text("sm")}
    color: ${color.foreground};
    outline-style: none;
    transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;
    transition-timing-function: ${motion.easing};
    transition-duration: ${motion.duration};

    &:focus,
    &[data-highlighted] {
      background-color: ${color.secondary};
      color: ${color.foreground};
    }

    &[data-state="checked"] {
      background-color: ${color.secondary};
      font-weight: ${fontWeight.semibold};
      color: ${color.foreground};
    }

    &[data-disabled] {
      pointer-events: none;
      opacity: 50%;
    }

    ${(p) =>
      p.$compact &&
      css`
        margin-inline: ${space[0.5]};
        width: calc(100% - 6px) !important;
        border-radius: calc(${radius.input} - 2px) !important;
      `}
  }
`;

export const IndicatorSlot = styled.span`
  @layer ui {
    position: absolute;
    right: ${space[3]};
    display: flex;
    height: ${space[4]};
    width: ${space[4]};
    align-items: center;
    justify-content: center;
    color: ${color.primary};
  }
`;

export const Separator = styled(SelectPrimitive.Separator)`
  @layer ui {
    margin-inline: calc(${space[1]} * -1);
    margin-block: ${space[1]};
    height: 1px;
    background-color: ${color.muted};
  }
`;

