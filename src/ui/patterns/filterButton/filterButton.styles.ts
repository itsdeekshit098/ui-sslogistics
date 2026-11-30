import styled, { css } from "styled-components";
import { color, fontWeight, space } from "../../tokens/tokens";

export const Label = styled.span<{ $hideOnPhone: boolean }>`
  @layer ui {
    ${(p) =>
      p.$hideOnPhone &&
      css`
        @media (width < 40rem) {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
      `}
  }
`;

export const CountBadge = styled.span<{ $spaced: boolean }>`
  @layer ui {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: ${space[5]};
    height: ${space[5]};
    padding-inline: ${space[1]};
    border-radius: var(--badge-radius);
    background-color: ${color.primary};
    color: ${color.primaryForeground};
    font-size: 0.6875rem;
    font-weight: ${fontWeight.semibold};
    ${(p) => p.$spaced && `margin-left: ${space[1.5]};`}
  }
`;
