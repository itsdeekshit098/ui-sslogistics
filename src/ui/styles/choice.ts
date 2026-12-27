import styled, { css } from "styled-components";
import { color, desktopType, space } from "../tokens/tokens";
import { desktopText, onDesktop, text } from "./mixins";

/* Shared by Checkbox, Radio and their groups: hint and error lines, headings. */

export const WithNote = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: ${space[0.5]};
  }
`;

export const Note = styled.span<{ $error: boolean }>`
  @layer ui {
    ${text("xs")}
    color: ${(p) => (p.$error ? color.destructive : color.mutedForeground)};
  }

  ${onDesktop(css`
    ${desktopText(desktopType.small)}
  `)}
`;

export const HiddenText = styled.span`
  @layer ui {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
`;

export const GroupHeading = styled.span`
  @layer ui {
    ${text("sm")}
    font-weight: 600;
    color: ${color.foreground};
  }
`;
