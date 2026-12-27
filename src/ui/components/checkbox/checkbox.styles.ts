import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, radius, space } from "../../tokens/tokens";
import { colorTransition, desktopText, onDesktop, onHover, text } from "../../styles/mixins";

export const Wrapper = styled.label<{ $disabled: boolean }>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[2]};
    ${text("sm")}
    color: ${color.foreground};
    cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
    opacity: ${(p) => (p.$disabled ? "50%" : "100%")};
  }
`;

const BOX: Record<"sm" | "md" | "lg", string> = { sm: "1rem", md: "1.25rem", lg: "1.5rem" };

/** The real <input>, drawn as a box: focus, keyboard and forms all keep working natively. */
export const Box = styled.input<{ $size: "sm" | "md" | "lg" }>`
  @layer ui {
    appearance: none;
    position: relative;
    flex-shrink: 0;
    width: ${(p) => BOX[p.$size]};
    height: ${(p) => BOX[p.$size]};
    margin: 0;
    border-radius: ${radius.xs};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.input};
    background-color: ${color.background};
    cursor: inherit;
    ${colorTransition}

    &[aria-invalid="true"]:not(:checked) {
      border-color: ${color.destructive};
    }

    &:focus-visible {
      outline-style: none;
      box-shadow:
        0 0 0 2px ${color.background},
        0 0 0 4px ${color.ring};
    }

    &:checked,
    &:indeterminate {
      border-color: ${color.primary};
      background-color: ${color.primary};
    }

    /* The tick, drawn with borders. */
    &:checked::after {
      content: "";
      position: absolute;
      left: 34%;
      top: 14%;
      width: 28%;
      height: 54%;
      border: solid ${color.primaryForeground};
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    /* The dash for "some selected". */
    &:indeterminate::after {
      content: "";
      position: absolute;
      left: 22%;
      right: 22%;
      top: calc(50% - 1px);
      height: 2px;
      background-color: ${color.primaryForeground};
    }
  }

  ${(p) =>
    onDesktop(css`
      ${p.$size === "md" &&
      css`
        width: ${desktop.tick};
        height: ${desktop.tick};
      `}
      border-width: 1.5px;
      &:not(:checked):not(:indeterminate) {
        background-color: ${desktop.field};
      }
    `)}
`;

export const Choices = styled.div<{ $horizontal: boolean }>`
  @layer ui {
    display: flex;
    flex-direction: ${(p) => (p.$horizontal ? "row" : "column")};
    flex-wrap: wrap;
    align-items: flex-start;
    gap: ${space[3]};
  }
`;

// ── `boxes`: pick many from a grid ──

/** The heading on the left, "Choose all that apply" on the right. */
export const BoxesHead = styled.div`
  @layer ui {
    display: flex;
    width: 100%;
    align-items: baseline;
    justify-content: space-between;
    gap: ${space[3]};
    margin-bottom: ${space[1.5]};
  }
`;

export const Instruction = styled.span`
  @layer ui {
    ${desktopText(desktopType.small)}
    color: ${color.mutedForeground};
  }
`;

export const BoxGrid = styled.div`
  @layer ui {
    display: grid;
    width: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: ${space[2]} ${space[4]};
  }

  ${onDesktop(css`
    grid-template-columns: repeat(2, minmax(0, 1fr));
  `)}
`;

export const BoxOption = styled.label<{ $on: boolean; $disabled: boolean; $error: boolean }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[2.5]};
    min-height: ${space[11]};
    padding: ${space[2]} ${space[3]};
    border: 1px solid ${(p) => (p.$on ? color.primary : p.$error ? color.destructive : desktop.lineStrong)};
    border-radius: ${desktop.radiusControl};
    background-color: ${(p) => (p.$on ? desktop.selected : desktop.raised)};
    color: ${(p) => (p.$on ? desktop.selectedForeground : color.foreground)};
    ${desktopText(desktopType.body)}
    font-weight: ${fontWeight.medium};
    cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
    opacity: ${(p) => (p.$disabled ? "50%" : "100%")};
    ${colorTransition}
    ${(p) =>
      !p.$disabled &&
      onHover(css`
        border-color: ${color.primary};
      `)}

    /* The ring goes round the whole box, since the whole box is the control. */
    &:has(input:focus-visible) {
      outline: 3px solid ${desktop.selectedRing};
      outline-offset: 1px;
    }
    & input:focus-visible {
      box-shadow: none;
    }
  }

  ${onDesktop(css`
    min-height: ${space[10]};
  `)}
`;

export const BoxLabel = styled.span`
  @layer ui {
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;
