import styled, { css } from "styled-components";
import { ChevronDownIcon } from "../../icons";
import { color, fontWeight, radius, space } from "../../tokens/tokens";
import { colorTransition, onHover, text } from "../../styles/mixins";

export type Size = "sm" | "default" | "lg";

const summarySizes: Record<Size, ReturnType<typeof css>> = {
  sm: css`
    padding: ${space[2]} ${space[3]};
    ${text("xs")}
  `,
  default: css`
    padding: ${space[3]} ${space[4]};
    ${text("sm")}
  `,
  lg: css`
    padding: ${space[4]} ${space[5]};
    ${text("base")}
  `,
};

export const Root = styled.div<{ $bordered: boolean }>`
  @layer ui {
    width: 100%;

    & > * + * {
      border-top: 1px solid ${color.border};
    }

    ${(p) =>
      p.$bordered &&
      css`
        border: 1px solid ${color.border};
        border-radius: ${radius.input};
        overflow: hidden;
      `}
  }
`;

export const Item = styled.details`
  @layer ui {
    & > summary {
      list-style: none;
    }

    & > summary::-webkit-details-marker {
      display: none;
    }
  }
`;

export const Summary = styled.summary<{ $size: Size; $disabled: boolean }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[3]};
    cursor: pointer;
    font-weight: ${fontWeight.medium};
    ${colorTransition}
    ${(p) => summarySizes[p.$size]}

    ${onHover(css`
      background-color: ${color.accent};
    `)}

    &:focus-visible {
      outline: none;
      box-shadow: inset 0 0 0 2px ${color.ring};
    }

    ${(p) =>
      p.$disabled &&
      css`
        cursor: not-allowed;
        opacity: 50%;
      `}
  }
`;

export const Heading = styled.span`
  @layer ui {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    overflow-wrap: anywhere;
  }
`;

export const Description = styled.span`
  @layer ui {
    color: ${color.mutedForeground};
    font-weight: 400;
    ${text("xs")}
  }
`;

export const Slot = styled.span`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
  }
`;

export const Arrow = styled(ChevronDownIcon)`
  @layer ui {
    flex-shrink: 0;
    color: ${color.mutedForeground};
    transition: rotate 150ms ease;

    ${Item}[open] > summary & {
      rotate: 180deg;
    }
  }
`;

export const Content = styled.div<{ $size: Size }>`
  @layer ui {
    ${(p) => summarySizes[p.$size]}
    padding-top: ${space[1]};
  }
`;
