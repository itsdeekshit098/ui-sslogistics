import styled, { css } from "styled-components";
import { fontWeight } from "../../tokens/tokens";

/**
 * A vehicle's registration drawn as the real yellow plate, so a number reads
 * as a vehicle at a glance. The same yellow in light and dark: it is the plate.
 */
export const Plate = styled.span<{ $size: "sm" | "lg" }>`
  @layer ui {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    height: 1.5rem;
    padding-inline: 0.4375rem;
    border: 1px solid #1f2937;
    border-radius: 0.25rem;
    background-color: #ffd43b;
    color: #111827;
    font-size: 0.8125rem;
    line-height: 1;
    font-weight: ${fontWeight.semibold};
    letter-spacing: 0.025rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    &:is(.dark *) {
      box-shadow: 0 0 0 1px rgb(255 255 255 / 0.25);
    }

    ${(p) =>
      p.$size === "lg" &&
      css`
        height: 2rem;
        padding-inline: 0.625rem;
        font-size: 1.0625rem;
      `}
  }
`;
