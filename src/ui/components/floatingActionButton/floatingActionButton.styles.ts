import styled, { css } from "styled-components";
import { enterFrom } from "../../tokens/keyframes";
import { color, fontWeight, mix, motion, palette, phone, radius, shadow, space } from "../../tokens/tokens";
import { onDesktop, playOnce, tapArea, text } from "../../styles/mixins";

/** Fixed to the bottom-right corner, above the page. Phone widths only. */
export const Corner = styled.div`
  @layer ui {
    position: fixed;
    right: ${space[4]};
    /* Above the app's bottom bar and a docked action bar, when it has them. */
    bottom: calc(var(--mobile-bottom-clearance, 0px) + var(--m-bottom-nav, 0px) + var(--m-action-bar, 0px) + 1rem);
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: ${space[2]};
  }

  ${onDesktop(css`
    display: none;
  `)}
`;

const appear = enterFrom({ opacity: 0, y: "0.5rem" });

/** The "why is this disabled" bubble that appears on tap. */
export const Reason = styled.div`
  @layer ui {
    max-width: 16rem;
    border-radius: ${radius.base};
    background-color: ${color.foreground};
    padding-inline: ${space[3]};
    padding-block: ${space[2]};
    ${text("xs")}
    color: ${color.background};
    box-shadow: ${shadow.lg};
    ${playOnce(appear)}
  }
`;

export const Fab = styled.button<{ $accent?: string; $disabled: boolean }>`
  @layer ui {
    display: flex;
    height: ${space[14]};
    width: ${space[14]};
    align-items: center;
    justify-content: center;
    border-radius: ${radius.phoneCard};
    background-color: ${color.primary};
    color: ${palette.white};
    box-shadow: ${shadow.md};
    transition-property: transform, translate, scale, rotate;
    transition-timing-function: ${motion.easing};
    transition-duration: ${motion.duration};

    &:active {
      scale: 95% 95%;
    }

    ${(p) =>
      p.$accent &&
      !p.$disabled &&
      css`
        background: ${p.$accent};
      `}

    ${(p) =>
      p.$disabled &&
      css`
        opacity: 60%;
        box-shadow: none;
      `}
  }
`;

/**
 * The same action in the phone top bar: the web's small primary button.
 * Its label stays on one line; pages keep these labels short.
 */
export const BarAction = styled.button<{ $disabled: boolean }>`
  ${tapArea}
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: ${space[1.5]};
    height: 2.25rem;
    padding-inline: ${space[3]};
    border-radius: ${radius.phoneControl};
    background-color: ${color.primary};
    color: ${color.primaryForeground};
    ${text("sm")}
    font-weight: ${fontWeight.semibold};
    white-space: nowrap;

    &:active {
      background-color: ${mix(color.primary, 90)};
    }

    ${(p) =>
      p.$disabled &&
      css`
        opacity: 60%;
      `}
  }
`;

/** An icon-only button in the top bar; always the last thing in it. */
export const BarIconButton = styled.button`
  @layer ui {
    order: 1;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: ${radius.phoneControl};
    color: ${color.mutedForeground};
    position: relative;

    &:active {
      background-color: ${color.muted};
    }
  }
`;

/** A small count on a top-bar icon (how many filters are on). */
export const BarCount = styled.span`
  @layer ui {
    position: absolute;
    top: 0.25rem;
    right: 0.125rem;
    display: inline-flex;
    min-width: 1.125rem;
    height: 1.125rem;
    align-items: center;
    justify-content: center;
    padding-inline: 0.25rem;
    border-radius: ${phone.radiusPill};
    background-color: ${color.primary};
    color: ${color.primaryForeground};
    font-size: 0.6875rem;
    font-weight: 700;
    line-height: 1;
  }
`;

/** The "why is this disabled" bubble under the top bar. */
export const BarReason = styled.div`
  @layer ui {
    position: fixed;
    top: calc(env(safe-area-inset-top, 0px) + 3.75rem);
    right: ${space[3]};
    z-index: 40;
    max-width: 16rem;
    border-radius: ${radius.base};
    background-color: ${color.foreground};
    padding-inline: ${space[3]};
    padding-block: ${space[2]};
    ${text("xs")}
    color: ${color.background};
    box-shadow: ${shadow.lg};
    ${playOnce(appear)}
  }
`;

/** Holds a page's own control in the top bar (a Day / Month switch). */
export const BarSlot = styled.div`
  @layer ui {
    display: inline-flex;
    align-items: center;
  }
`;
