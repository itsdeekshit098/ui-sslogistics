import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, mix, palette, radius, space } from "../../tokens/tokens";
import { colorTransition, desktopText, onDesktop, onHover, onPhone, text } from "../../styles/mixins";
import type { SegmentSize } from "../../styles/segment";
import type { TabBadgeTone } from "./tabs.types";

const FADE = "24px";

/** Fades whichever edge of the strip still has tabs scrolled out of view. */
const edgeFade = ({ $fadeLeft, $fadeRight }: { $fadeLeft: boolean; $fadeRight: boolean }) =>
  ($fadeLeft || $fadeRight) &&
  css`
    mask-image: linear-gradient(
      to right,
      ${$fadeLeft ? "transparent" : palette.black},
      ${palette.black} ${FADE},
      ${palette.black} calc(100% - ${FADE}),
      ${$fadeRight ? "transparent" : palette.black}
    );
  `;

export const Frame = styled.div<{ $divider: boolean }>`
  @layer ui {
    display: flex;
    min-width: 0;
    max-width: 100%;
    align-items: stretch;

    ${(p) =>
      p.$divider &&
      css`
        border-bottom: 1px solid ${color.border};
      `}
  }
`;

export const Track = styled.div<{ $fadeLeft: boolean; $fadeRight: boolean }>`
  @layer ui {
    position: relative;
    display: flex;
    min-width: 0;
    flex: 1;
    gap: ${space[1]};
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    ${edgeFade}
  }
`;

export const Tab = styled.button<{
  $active: boolean;
  /** The sliding line is drawing the underline, so the tab must not. */
  $slider: boolean;
  $size?: SegmentSize;
  $fullWidth?: boolean;
}>`
  @layer ui {
    display: flex;
    /* Keeps short labels ("All") an easy target. */
    min-width: ${space[11]};
    min-height: ${space[11]};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: ${space[2]};
    border-radius: ${radius.sm} ${radius.sm} 0 0;
    padding-inline: ${space[3]};
    white-space: nowrap;
    text-decoration: none;
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    color: ${(p) => (p.$active ? color.primary : color.mutedForeground)};
    ${colorTransition}

    ${(p) =>
      p.$active &&
      !p.$slider &&
      css`
        box-shadow: inset 0 -2px 0 ${color.primary};
      `}

    ${(p) =>
      !p.$active &&
      onHover(css`
        &:not(:disabled) {
          background-color: ${color.muted};
          color: ${color.foreground};
        }
      `)}

    &:focus-visible {
      outline: 2px solid ${color.ring};
      outline-offset: -2px;
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 50%;
    }

    ${(p) =>
      p.$size === "sm" &&
      css`
        min-height: ${space[9]};
        padding-inline: ${space[2]};
        ${text("xs")}
      `}
    ${(p) =>
      p.$size === "lg" &&
      css`
        min-height: ${space[12]};
        padding-inline: ${space[4]};
        ${text("base")}
      `}
    ${(p) =>
      p.$fullWidth &&
      css`
        flex: 1 0 auto;
      `}
  }

  /* The app's tab bar: tabs share the width, and scroll only when they can't fit. */
  ${onPhone(css`
    flex: 1 0 auto;
    font-weight: ${fontWeight.semibold};
  `)}

  ${(p) =>
    onDesktop(css`
      min-width: 0;
      padding-inline: ${space[1]};
      ${!p.$fullWidth && `margin-right: ${space[4]};`}
      ${desktopText(desktopType.strong)}
      ${onHover(css`
        &:not(:disabled) {
          background-color: transparent;
        }
      `)}
    `)}
`;

/** One line that slides to the selected tab. Placed from measurements, as CSS variables. */
export const Slider = styled.span.attrs<{ $x: number; $width: number }>((p) => ({
  style: { "--tab-x": `${p.$x}px`, "--tab-w": `${p.$width}px` } as Record<string, string>,
}))`
  @layer ui {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 2px;
    width: var(--tab-w);
    transform: translateX(var(--tab-x));
    border-radius: 2px 2px 0 0;
    background-color: ${color.primary};
    pointer-events: none;
    transition:
      transform 200ms ease,
      width 200ms ease;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
`;

/** Desktop only: a mouse can't swipe a strip, so it gets a button at each end. */
export const ScrollButton = styled.button`
  @layer ui {
    display: inline-flex;
    width: ${space[8]};
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${radius.sm};
    color: ${color.mutedForeground};

    ${onHover(css`
      &:not(:disabled) {
        background-color: ${color.muted};
        color: ${color.foreground};
      }
    `)}

    &:disabled {
      opacity: 35%;
    }
  }

  ${onPhone(css`
    display: none;
  `)}
`;

const BADGE_TONES: Record<TabBadgeTone, ReturnType<typeof css>> = {
  neutral: css`
    background-color: ${color.muted};
    color: ${color.mutedForeground};
  `,
  warning: css`
    background-color: ${color.warningSubtle};
    color: ${color.warningSubtleForeground};
  `,
  danger: css`
    background-color: ${color.destructiveSubtle};
    color: ${color.destructiveSubtleForeground};
  `,
};

export const Badge = styled.span<{ $active: boolean; $tone: TabBadgeTone }>`
  @layer ui {
    min-width: ${space[5]};
    border-radius: ${radius.full};
    padding-inline: ${space[1.5]};
    ${text("xs")}
    font-variant-numeric: tabular-nums;
    font-weight: ${fontWeight.medium};
    text-align: center;
    ${(p) => BADGE_TONES[p.$tone]}

    ${(p) =>
      p.$active &&
      p.$tone === "neutral" &&
      css`
        background-color: ${mix(color.primary, 12)};
        color: ${color.primary};
      `}
  }

  ${(p) =>
    onDesktop(css`
      padding-inline: 0.4375rem;
      ${desktopText(desktopType.smallStrong)}
      line-height: 1.25rem;
      ${p.$tone === "neutral" &&
      css`
        background-color: ${p.$active ? desktop.selected : desktop.neutral};
        color: ${p.$active ? desktop.selectedForeground : desktop.neutralForeground};
      `}
    `)}
`;
