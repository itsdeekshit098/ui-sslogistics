import styled, { css } from "styled-components";
import { color, control, desktop, desktopType, fontWeight, mix, phone, phoneType, radius, space } from "../../tokens/tokens";
import { colorTransition, desktopText, focusRing, onDesktop, onHover, onPhone, tapArea, text } from "../../styles/mixins";
import { Slot } from "../slot";
import { toneColors } from "../../styles/tone";
import type { ButtonJustify, ButtonSize, ButtonVariant } from "./button.types";

interface StyleProps {
  $variant: ButtonVariant;
  $size: ButtonSize;
  $iconOnly?: boolean;
  $withIcon?: boolean;
  $fullWidth?: boolean;
  $justify?: ButtonJustify;
}

/** The side of a square icon-only button, per size. */
const squareSide: Record<ButtonSize, string> = {
  default: control.height,
  sm: control.heightSm,
  lg: control.heightLg,
  icon: control.height,
};

const justifyContent: Record<ButtonJustify, string> = {
  center: "center",
  start: "flex-start",
  between: "space-between",
};

const sizes: Record<ButtonSize, ReturnType<typeof css>> = {
  default: css`
    height: ${control.height};
    padding-inline: ${space[4]};
    padding-block: ${space[2]};
  `,
  sm: css`
    height: ${control.heightSm};
    padding-inline: ${space[3]};
  `,
  lg: css`
    height: ${control.heightLg};
    padding-inline: ${space[8]};
  `,
  icon: css`
    height: ${control.height};
    width: ${control.height};
  `,
};

const variants: Record<ButtonVariant, ReturnType<typeof css>> = {
  default: css`
    background-color: ${color.primary};
    color: ${color.primaryForeground};
    ${onHover(css`
      background-color: ${mix(color.primary, 90)};
    `)}
  `,
  destructive: css`
    background-color: ${color.destructive};
    color: ${color.destructiveForeground};
    ${onHover(css`
      background-color: ${mix(color.destructive, 90)};
    `)}
  `,
  outline: css`
    border-width: 1px;
    border-style: solid;
    border-color: ${color.input};
    background-color: ${color.background};
    ${onHover(css`
      background-color: ${color.accent};
      color: ${color.accentForeground};
    `)}
  `,
  secondary: css`
    background-color: ${color.secondary};
    color: ${color.secondaryForeground};
    ${onHover(css`
      background-color: ${mix(color.secondary, 80)};
    `)}
  `,
  ghost: css`
    ${onHover(css`
      background-color: ${color.accent};
      color: ${color.accentForeground};
    `)}
  `,
  tonal: css`
    background-color: ${toneColors.primary.subtle};
    color: ${toneColors.primary.onSubtle};
    font-weight: ${fontWeight.semibold};
    ${onHover(css`
      background-color: ${mix(color.primary, 16)};
    `)}
  `,
  link: css`
    color: ${color.primary};
    text-underline-offset: 4px;
    ${onHover(css`
      text-decoration-line: underline;
    `)}
  `,
};

const buttonStyles = css<StyleProps>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    border-radius: ${radius.input};
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    ${colorTransition}
    transition-property: color, background-color, border-color, box-shadow, transform;
    cursor: pointer;

    /* A press: a small step down, never on a text link. */
    &:active:not(:disabled) {
      ${(p) => p.$variant !== "link" && "transform: scale(0.98);"}
    }

    /* Loading: a spinner joins the label. */
    &[aria-busy="true"] {
      gap: ${space[2]};
      cursor: progress;
    }

    &:focus-visible {
      ${focusRing}
    }

    &:disabled {
      opacity: 50%;
      cursor: not-allowed;
    }

    /* Busy is disabled too, but it should read as working, not as unavailable. */
    &[aria-busy="true"]:disabled {
      opacity: 100%;
      cursor: progress;
    }

    ${(p) => sizes[p.$size]}
    ${(p) => variants[p.$variant]}

    /* The options below add rules only when used, so a plain button is unchanged. */
    ${(p) =>
      p.$withIcon &&
      css`
        gap: ${space[2]};
      `}
    ${(p) =>
      p.$iconOnly &&
      css`
        width: ${squareSide[p.$size]};
        height: ${squareSide[p.$size]};
        padding-inline: 0;
        /* A crowded row must not squeeze the square. */
        flex-shrink: 0;
      `}
    ${(p) =>
      p.$fullWidth &&
      css`
        display: flex;
        width: 100%;
      `}
    ${(p) =>
      p.$justify &&
      p.$justify !== "center" &&
      css`
        justify-content: ${justifyContent[p.$justify]};
      `}
  }

  /* Phones: an outline button takes the colour of what it sits on. The page
     colour made it a dark block on a sheet or card in dark mode (and grey on
     white in light). Outside the block above: a nested layer would lose to it. */
  ${(p) =>
    p.$variant === "outline" &&
    onPhone(css`
      &:not(:hover) {
        background-color: transparent;
      }
    `)}
`;

/* Phones (decision 0030): fully rounded, 44 high by default, 36 small and
   52 large (the main button of a sheet or form), 15px semibold labels. */
const phoneSizes: Record<ButtonSize, ReturnType<typeof css>> = {
  default: css`
    height: ${phone.btn};
    padding-inline: ${phone.gapLg};
  `,
  sm: css`
    height: ${phone.btnSm};
    padding-inline: ${phone.gap};
    font-size: ${phoneType.secondary.size};
  `,
  lg: css`
    height: ${phone.btnMain};
    padding-inline: 1.25rem;
    font-size: ${phoneType.row.size};
  `,
  icon: css`
    height: ${phone.btn};
    width: ${phone.btn};
  `,
};

const phoneButton = css<StyleProps>`
  ${(p) => p.$variant !== "link" && tapArea}
  ${(p) =>
    p.$variant !== "link" &&
    onPhone(css`
      border-radius: ${phone.radiusPill};
      font-size: ${phoneType.body.size};
      font-weight: ${fontWeight.semibold};
      ${phoneSizes[p.$size]}
      ${p.$iconOnly &&
      css`
        width: ${p.$size === "sm" ? phone.btnSm : p.$size === "lg" ? phone.btnMain : phone.btn};
        padding-inline: 0;
      `}
    `)}
`;

/* Desktop (768px and up): 14px semibold on 6px corners, 14px side padding (12px
   on the small size). An outline button is white with a firm edge; a button
   that is saving turns grey, so it reads as "wait" and not as "press me". */
const desktopButton = css<StyleProps>`
  ${(p) =>
    p.$variant !== "link" &&
    onDesktop(css`
      ${desktopText(desktopType.strong)}
      ${!p.$iconOnly && p.$size === "default" && `padding-inline: ${space[3.5]};`}
      ${!p.$iconOnly && p.$size === "lg" && `padding-inline: ${space[5]};`}
      ${p.$variant === "outline" &&
      css`
        border-color: ${desktop.lineStrong};
        background-color: ${desktop.raised};
      `}
      ${p.$variant === "ghost" && (p.$iconOnly || p.$size === "icon") && `color: ${color.mutedForeground};`}
      ${(p.$variant === "default" || p.$variant === "destructive" || p.$variant === "outline") &&
      css`
        &[aria-busy="true"]:disabled {
          border-color: transparent;
          background-color: ${desktop.locked};
          color: ${color.mutedForeground};
        }
      `}
    `)}
`;

export const StyledButton = styled.button<StyleProps>`
  ${buttonStyles}
  ${phoneButton}
  ${desktopButton}
`;

/** The same look on a real link (`href`). */
export const StyledLinkButton = styled.a<StyleProps>`
  ${buttonStyles}
  ${phoneButton}
  ${desktopButton}

  @layer ui {
    ${(p) => p.$variant !== "link" && "text-decoration-line: none;"}

    &[aria-disabled="true"] {
      opacity: 50%;
      cursor: not-allowed;
    }

    &[aria-busy="true"] {
      opacity: 100%;
      cursor: progress;
    }
  }
`;

/** The same look on whatever element `asChild` hands us (a link, usually). */
export const StyledSlot = styled(Slot)<StyleProps>`
  ${buttonStyles}
  ${phoneButton}
  ${desktopButton}
`;

/** Holds `icon` / `trailingIcon` so an icon of any size lines up with the label. */
export const IconSlot = styled.span`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
  }
`;

/** The label of a `hiddenLabel` button: read out, not shown. */
export const HiddenLabel = styled.span`
  @layer ui {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
`;
