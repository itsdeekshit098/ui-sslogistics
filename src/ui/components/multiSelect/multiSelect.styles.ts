import styled, { css } from "styled-components";
import { color, control, desktop, fontWeight, radius, space } from "../../tokens/tokens";
import { colorTransition, focusRing, onDesktop, onHover, text } from "../../styles/mixins";
import type { FieldSize } from "../input";

export const Root = styled.div`
  @layer ui {
    position: relative;
    width: 100%;
  }
`;

export const Trigger = styled.button<{ $fieldSize: FieldSize; $invalid: boolean }>`
  @layer ui {
    display: flex;
    width: 100%;
    height: ${control.heightLg};
    align-items: center;
    justify-content: space-between;
    gap: ${space[2]};
    border-radius: ${radius.input};
    border: 1px solid ${(p) => (p.$invalid ? color.destructive : color.input)};
    background-color: ${color.background};
    color: ${color.foreground};
    padding-inline: ${space[3]};
    text-align: left;
    cursor: pointer;
    ${text("base")}
    ${colorTransition}

    &:focus-visible {
      ${focusRing}
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 50%;
    }
  }

  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
    font-weight: ${fontWeight.medium};
    background-color: ${desktop.field};
  `)}

  ${(p) =>
    p.$fieldSize !== "default" &&
    css`
      height: ${p.$fieldSize === "sm" ? control.heightSm : control.heightLg};
      ${onDesktop(css`
        height: ${p.$fieldSize === "sm" ? control.heightSm : control.heightLg};
      `)}
    `}
`;

export const Summary = styled.span<{ $placeholder: boolean; $clearable: boolean }>`
  @layer ui {
    flex: 1;
    min-width: 0;
    /* Room for the × between the text and the arrow. */
    margin-right: ${(p) => (p.$clearable ? space[7] : "0")};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${(p) => (p.$placeholder ? color.placeholderForeground : "inherit")};
  }
`;

export const Arrow = styled.span`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    color: ${color.mutedForeground};
  }
`;

export const Clear = styled.button`
  @layer ui {
    position: absolute;
    right: ${space[9]};
    top: 50%;
    translate: 0 -50%;
    display: inline-flex;
    width: ${space[6]};
    height: ${space[6]};
    align-items: center;
    justify-content: center;
    border: 0;
    padding: 0;
    border-radius: ${radius.base};
    background: transparent;
    color: ${color.mutedForeground};
    cursor: pointer;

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

export const Tools = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[1]};
    padding-bottom: ${space[1]};
  }
`;

export const AllButton = styled.button`
  @layer ui {
    align-self: flex-start;
    border: 0;
    background: transparent;
    padding: ${space[1]} ${space[2]};
    color: ${color.primary};
    cursor: pointer;
    ${text("xs")}
    font-weight: 600;

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px ${color.ring};
    }
  }
`;

export const List = styled.div`
  @layer ui {
    max-height: 15rem;
    overflow-y: auto;
    outline: none;

    &:focus-visible {
      box-shadow: inset 0 0 0 2px ${color.ring};
    }
  }
`;

export const Option = styled.div<{ $active: boolean; $disabled: boolean }>`
  @layer ui {
    display: flex;
    min-height: ${space[10]};
    align-items: center;
    gap: ${space[2]};
    border-radius: ${radius.xs};
    padding: ${space[1.5]} ${space[2]};
    cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
    opacity: ${(p) => (p.$disabled ? "50%" : "100%")};
    background-color: ${(p) => (p.$active ? color.secondary : "transparent")};
    ${text("sm")}
  }
`;

export const Mark = styled.span<{ $on: boolean }>`
  @layer ui {
    display: inline-flex;
    width: 1.125rem;
    height: 1.125rem;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${radius.xs};
    border: 1px solid ${(p) => (p.$on ? color.primary : color.input)};
    background-color: ${(p) => (p.$on ? color.primary : color.background)};
    color: ${color.primaryForeground};
  }

  ${(p) =>
    !p.$on &&
    onDesktop(css`
      background-color: ${desktop.field};
    `)}
`;

export const OptionText = styled.span`
  @layer ui {
    display: flex;
    min-width: 0;
    flex-direction: column;
    overflow-wrap: anywhere;
  }
`;

export const Description = styled.span`
  @layer ui {
    color: ${color.mutedForeground};
    ${text("xs")}
  }
`;

export const Message = styled.div`
  @layer ui {
    display: flex;
    justify-content: center;
    padding: ${space[3]};
    color: ${color.mutedForeground};
    ${text("sm")}
  }
`;
