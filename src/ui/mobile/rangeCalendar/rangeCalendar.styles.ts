import styled, { css } from "styled-components";
import { toneColors } from "../../styles/tone";
import { color, desktop, desktopType, palette, phone, phoneType } from "../../tokens/tokens";
import { desktopText, focusRing, onDesktop, phoneText } from "../../styles/mixins";

export const Root = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gapSm};
    width: 100%;
    color: ${color.foreground};
  }
`;

export const Header = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${phone.gapSm};
  }
`;

export const Title = styled.div`
  @layer ui {
    ${phoneText(phoneType.row)}
    font-weight: 700;
  }
`;

export const Nav = styled.div`
  @layer ui {
    display: flex;
    gap: ${phone.gapSm};
  }
`;

export const NavButton = styled.button`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${phone.tap};
    height: ${phone.tap};
    border: 1px solid ${color.border};
    border-radius: ${phone.radiusIcon};
    background-color: ${color.card};
    color: ${color.foreground};
    -webkit-tap-highlight-color: transparent;
    &:active {
      background-color: ${color.muted};
    }
    &:focus-visible {
      ${focusRing}
    }
  }
  ${onDesktop(css`
    width: ${desktop.chip};
    height: ${desktop.chip};
    border-radius: ${desktop.radiusControl};
  `)}
`;

export const Grid = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    row-gap: 0.25rem;
  }
`;

export const Weekday = styled.div`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 600;
    text-align: center;
    color: ${color.mutedForeground};
  }
`;

/** Carries the tint between the two ends, rounded where the range begins and stops. */
export const DayCell = styled.div<{ $between: boolean; $first: boolean; $last: boolean }>`
  @layer ui {
    ${(p) =>
      p.$between &&
      css`
        background-color: ${toneColors.primary.subtle};
      `}
    ${(p) =>
      p.$first &&
      css`
        border-start-start-radius: ${phone.radiusIcon};
        border-end-start-radius: ${phone.radiusIcon};
      `}
    ${(p) =>
      p.$last &&
      css`
        border-start-end-radius: ${phone.radiusIcon};
        border-end-end-radius: ${phone.radiusIcon};
      `}
  }
`;

export const Day = styled.button<{ $end: boolean; $today: boolean }>`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: ${phone.tap};
    border: 0;
    border-radius: ${phone.radiusIcon};
    background-color: transparent;
    ${phoneText(phoneType.row)}
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: inherit;
    -webkit-tap-highlight-color: transparent;
    ${(p) =>
      p.$today &&
      css`
        font-weight: 700;
        box-shadow: inset 0 0 0 1px ${color.input};
      `}
    ${(p) =>
      p.$end &&
      css`
        background-color: ${color.primary};
        color: ${palette.white};
        font-weight: 700;
        box-shadow: none;
      `}
    &:focus-visible {
      ${focusRing}
    }
    &:disabled {
      opacity: 0.35;
    }
  }
  ${onDesktop(css`
    height: ${desktop.chip};
    border-radius: ${desktop.radiusControl};
    cursor: pointer;
    ${desktopText(desktopType.body)}
    font-weight: 500;
  `)}
`;
