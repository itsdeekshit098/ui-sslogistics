import styled from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { focusRing, phoneText } from "../../styles/mixins";
import { media } from "../../tokens/media";

export const Grid = styled.ul<{ $columns: number }>`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(${(p) => p.$columns}, minmax(0, 1fr));
    row-gap: ${phone.gap};
    column-gap: 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
`;

export const Item = styled.li`
  @layer ui {
    display: flex;
    min-width: 0;
  }
`;

export const Tile = styled.a`
  @layer ui {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 0.375rem;
    min-width: 0;
    padding: 0.25rem 0;
    border: 0;
    border-radius: ${phone.radiusIcon};
    background: transparent;
    font: inherit;
    color: ${color.foreground};
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    &:focus-visible {
      ${focusRing}
    }
    &[aria-current="page"] > span:last-child {
      color: ${color.primaryText};
      font-weight: 600;
    }
  }
`;

export const IconWrap = styled.span`
  @layer ui {
    position: relative;
    display: inline-flex;
  }
`;

export const Count = styled.b`
  @layer ui {
    position: absolute;
    top: -0.25rem;
    right: -0.375rem;
    display: flex;
    min-width: ${phone.count};
    height: ${phone.count};
    align-items: center;
    justify-content: center;
    padding: 0 0.3125rem;
    border: 2px solid ${color.card};
    border-radius: ${phone.radiusPill};
    background-color: ${color.destructive};
    color: ${color.destructiveForeground};
    font-size: ${phoneType.label.size};
    line-height: 1;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
`;

export const Label = styled.span`
  @layer ui {
    ${phoneText(phoneType.small)}
    /* Wrap between words only: a word is never cut ("Attendanc-e"). */
    overflow-wrap: normal;
    word-break: normal;
    ${media.tinyPhone} {
      ${phoneText(phoneType.caption)}
      letter-spacing: -0.0125rem;
    }
  }
`;
