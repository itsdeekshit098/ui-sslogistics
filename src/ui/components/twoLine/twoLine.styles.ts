import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, radius, space } from "../../tokens/tokens";
import { desktopText, focusRing } from "../../styles/mixins";
import { toneColors, type Tone } from "../../styles/tone";

export const Root = styled.span<{ $align: "left" | "right" }>`
  @layer ui {
    display: flex;
    flex-direction: column;
    align-items: ${(p) => (p.$align === "right" ? "flex-end" : "flex-start")};
    gap: ${space[0.5]};
    min-width: 0;
    text-align: ${(p) => p.$align};
    /* A figure never breaks across lines. */
    & > :first-child {
      ${(p) => p.$align === "right" && "white-space: nowrap;"}
    }
  }
`;

export const Top = styled.span<{ $strong: boolean; $tone?: Tone; $whole?: boolean }>`
  @layer ui {
    max-width: 100%;
    ${desktopText(desktopType.body)}
    ${(p) => p.$strong && `font-weight: ${fontWeight.semibold};`}
    color: ${(p) => (p.$tone && p.$tone !== "neutral" ? toneColors[p.$tone].onSubtle : color.foreground)};
    overflow-wrap: anywhere;
    ${(p) => p.$whole && "white-space: nowrap;"}
  }
`;

export const Sub = styled.span<{ $tone?: Tone; $whole?: boolean }>`
  @layer ui {
    max-width: 100%;
    ${desktopText(desktopType.small)}
    color: ${(p) => (p.$tone && p.$tone !== "neutral" ? toneColors[p.$tone].onSubtle : color.mutedForeground)};
    overflow-wrap: anywhere;
    ${(p) => p.$whole && "white-space: nowrap;"}
  }
`;

const link = css<{ $whole?: boolean }>`
  max-width: 100%;
  padding: 0;
  border: 0;
  background: none;
  ${desktopText(desktopType.strong)}
  color: ${color.foreground};
  text-align: inherit;
  text-decoration: underline;
  text-decoration-color: ${desktop.linkLine};
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
  ${(p) => p.$whole && "white-space: nowrap;"}
  cursor: pointer;
  border-radius: ${radius.xs};
  &:hover {
    text-decoration-color: currentColor;
  }
  &:focus-visible {
    ${focusRing}
  }
`;

export const NameButton = styled.button<{ $whole?: boolean }>`
  @layer ui {
    ${link}
  }
`;

export const NameAnchor = styled.a<{ $whole?: boolean }>`
  @layer ui {
    ${link}
  }
`;
