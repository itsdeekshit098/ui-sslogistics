import styled, { css } from "styled-components";
import { color, palette, phone, phoneType } from "../../tokens/tokens";
import { toneColors } from "../../styles/tone";
import { focusRing, phoneText } from "../../styles/mixins";
import type { ListRowLineTone } from "./listRow.types";

export const Root = styled.div<{ $bare: boolean; $menu?: boolean; $disabled: boolean; $selected?: boolean }>`
  @layer ui {
    position: relative;
    display: flex;
    align-items: center;
    gap: ${phone.gapSm};
    min-width: 0;
    color: ${color.foreground};
    ${(p) =>
      p.$menu &&
      css`
        padding-right: ${phone.gapSm};
      `}
    ${(p) =>
      !p.$bare &&
      !p.$menu &&
      css`
        padding-right: ${phone.gap};
        /* A divider between rows of one card, starting under the text. */
        & + &::before {
          content: "";
          position: absolute;
          top: 0;
          right: 0;
          left: calc(${phone.gapLg} + ${phone.iconTile} + ${phone.gap});
          height: 1px;
          background-color: ${color.border};
        }
      `}
    ${(p) =>
      p.$disabled &&
      css`
        opacity: 0.55;
        pointer-events: none;
      `}
    ${(p) =>
      p.$selected &&
      css`
        background-color: ${toneColors.primary.subtle};
      `}
  }
`;

/** The row's own tap target: icon, words and figures. */
export const Main = styled.div<{ $bare: boolean; $menu?: boolean; $interactive: boolean }>`
  @layer ui {
    display: flex;
    flex: 1;
    align-items: center;
    gap: ${phone.gap};
    min-width: 0;
    border: 0;
    background: transparent;
    font: inherit;
    color: inherit;
    text-align: start;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    ${(p) =>
      !p.$bare &&
      css`
        min-height: ${phone.rowMin};
        padding: ${phone.gap} 0 ${phone.gap} ${p.$menu ? phone.gapSm : phone.gapLg};
      `}
    ${(p) =>
      p.$interactive &&
      css`
        cursor: pointer;
        &:active {
          background-color: ${color.muted};
        }
        &:focus-visible {
          ${focusRing}
          border-radius: ${phone.radiusIcon};
        }
      `}
  }
`;

export const Body = styled.span`
  @layer ui {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
  }
`;

export const Title = styled.span`
  @layer ui {
    ${phoneText(phoneType.row)}
    overflow-wrap: anywhere;
  }
`;

const lineColor: Record<ListRowLineTone, string> = {
  muted: color.mutedForeground,
  danger: toneColors.danger.onSubtle,
  warning: toneColors.warning.onSubtle,
  success: toneColors.success.onSubtle,
  primary: toneColors.primary.onSubtle,
};

export const Line = styled.span<{ $tone: ListRowLineTone; $clamp: boolean }>`
  @layer ui {
    ${phoneText(phoneType.secondary)}
    color: ${(p) => lineColor[p.$tone]};
    ${(p) => p.$tone !== "muted" && "font-weight: 500;"}
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
    ${(p) =>
      p.$clamp &&
      css`
        display: -webkit-box;
        overflow: hidden;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      `}
  }
`;

export const Side = styled.span`
  @layer ui {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
    text-align: end;
  }
`;

export const Amount = styled.span<{ $tone: "default" | "success" | "danger" }>`
  @layer ui {
    ${phoneText(phoneType.row)}
    font-weight: 700;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: ${(p) =>
      p.$tone === "success"
        ? toneColors.success.onSubtle
        : p.$tone === "danger"
          ? toneColors.danger.onSubtle
          : "inherit"};
  }
`;

export const Aside = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 400;
    color: ${phone.textTertiary};
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
`;

export const Chevron = styled.span`
  @layer ui {
    display: flex;
    flex: none;
    color: ${phone.textTertiary};
  }
`;

/** The round tick of a row that is one choice of a list. */
export const Tick = styled.span<{ $on: boolean }>`
  @layer ui {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    border: 2px solid ${(p) => (p.$on ? color.primary : color.input)};
    border-radius: ${phone.radiusPill};
    background-color: ${(p) => (p.$on ? color.primary : "transparent")};
    color: ${palette.white};
  }
`;

export const Actions = styled.div`
  @layer ui {
    display: flex;
    flex: none;
    align-items: center;
    gap: ${phone.gapSm};
  }
`;

/** The call button beside a row: its own 44px round target in the green tint. */
export const Call = styled.a`
  @layer ui {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: ${phone.tap};
    height: ${phone.tap};
    border-radius: ${phone.radiusPill};
    background-color: ${toneColors.success.subtle};
    color: ${toneColors.success.onSubtle};
    -webkit-tap-highlight-color: transparent;
    &:focus-visible {
      ${focusRing}
    }
  }
`;
