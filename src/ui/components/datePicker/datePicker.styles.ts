import styled, { css } from "styled-components";
import { color, control, space } from "../../tokens/tokens";
import { onDesktop, onPhone, text } from "../../styles/mixins";
import { desktopField, fieldStyles } from "../input/input.styles";
import { CalendarIcon } from "../../icons";

export const Wrapper = styled.div`
  @layer ui {
    position: relative;
    width: 100%;
  }
`;

/** Looks like an Input; opens the calendar. */
export const Trigger = styled.button<{ $empty: boolean; $invalid: boolean }>`
  @layer ui {
    ${fieldStyles}
    height: ${control.heightLg};
    align-items: center;
    justify-content: space-between;
    gap: ${space[2]};
    text-align: left;
    color: ${(p) => (p.$empty ? color.placeholderForeground : color.foreground)};
    cursor: pointer;

    ${(p) =>
      p.$invalid &&
      css`
        border-color: ${color.destructive};

        &:focus-visible {
          box-shadow:
            0 0 0 2px ${color.background},
            0 0 0 4px ${color.destructive};
        }
      `}

    &:disabled {
      cursor: not-allowed;
    }
  }

  /* Phones fill the field with the card colour, like Input. */
  ${onPhone(css`
    &:not(:disabled) {
      background-color: ${color.card};
    }
  `)}

  ${onDesktop(css`
    height: ${control.height};
    ${text("sm")}
    ${desktopField}

    /* A FormField's error reaches the field as aria-invalid. */
    &[aria-invalid="true"] {
      border-color: ${color.destructive};
    }
  `)}
  ${(p) =>
    p.$empty &&
    onDesktop(css`
      font-weight: 400;
    `)}
`;

export const Value = styled.span`
  @layer ui {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const TrailingIcon = styled(CalendarIcon)`
  @layer ui {
    flex-shrink: 0;
    color: ${color.mutedForeground};
  }
`;
