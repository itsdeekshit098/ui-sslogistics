import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, mix, phone, phoneType, radius, space } from "../../tokens/tokens";
import { colorTransition, desktopText, focusRing, onDesktop, onHover, onPhone, phoneText, text } from "../../styles/mixins";
import type { BadgeVariant } from "./badge.types";

interface StyleProps {
  $variant: BadgeVariant;
}

const solid = (background: string, foreground: string, hoverOpacity: number) => css`
  border-color: transparent;
  background-color: ${background};
  color: ${foreground};
  ${onHover(css`
    background-color: ${mix(background, hoverOpacity)};
  `)}
`;

const subtle = (tone: string, background: string, foreground: string, borderOpacity: number) => css`
  border-color: ${mix(tone, borderOpacity)};
  background-color: ${background};
  color: ${foreground};
`;

const variants: Record<BadgeVariant, ReturnType<typeof css>> = {
  default: solid(color.primary, color.primaryForeground, 80),
  secondary: solid(color.secondary, color.secondaryForeground, 80),
  destructive: solid(color.destructive, color.destructiveForeground, 80),
  success: solid(color.success, color.successForeground, 80),
  warning: solid(color.warning, color.warningForeground, 80),
  info: solid(color.info, color.infoForeground, 80),
  outline: css`
    color: ${color.foreground};
  `,
  "success-subtle": subtle(color.success, color.successSubtle, color.successSubtleForeground, 20),
  "warning-subtle": subtle(color.warning, color.warningSubtle, color.warningSubtleForeground, 25),
  "destructive-subtle": subtle(
    color.destructive,
    color.destructiveSubtle,
    color.destructiveSubtleForeground,
    20,
  ),
  "info-subtle": subtle(color.info, color.infoSubtle, color.infoSubtleForeground, 20),
  "neutral-subtle": css`
    border-color: transparent;
    background-color: ${desktop.neutral};
    color: ${desktop.neutralForeground};
  `,
};

export const StyledBadge = styled.div<StyleProps>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[1.5]};
    border-radius: ${radius.badge};
    border-width: 1px;
    border-style: solid;
    padding-inline: ${space[2.5]};
    padding-block: ${space[0.5]};
    ${text("xs")}
    font-weight: ${fontWeight.semibold};
    ${colorTransition}

    &:focus {
      ${focusRing}
    }

    ${(p) => variants[p.$variant]}

  }

  /* Phones (decision 0030): a pill, 12/16 semibold, never wrapping. */
  ${onPhone(css`
    border-radius: ${phone.radiusPill};
    padding-inline: ${phone.gapSm};
    padding-block: 0.125rem;
    ${phoneText(phoneType.caption)}
    font-weight: ${fontWeight.semibold};
    white-space: nowrap;
  `)}

  /* Desktop: a 24px label, 13px semibold on 6px corners, no edge line (only
     the outline variant has one). */
  ${(p) =>
    onDesktop(css`
      min-height: ${desktop.label};
      border-width: ${p.$variant === "outline" ? "1px" : "0"};
      padding-inline: ${space[2]};
      ${desktopText(desktopType.smallStrong)}
      white-space: nowrap;
      ${p.$variant === "secondary" &&
      css`
        background-color: ${desktop.neutral};
        color: ${desktop.neutralForeground};
      `}
    `)}
`;

export const Dot = styled.span`
  @layer ui {
    flex-shrink: 0;
    width: ${space[1.5]};
    height: ${space[1.5]};
    border-radius: 9999px;
    background-color: currentColor;
  }
`;
