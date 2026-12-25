import styled from "styled-components";
import { color, phone, phoneType } from "../../tokens/tokens";
import { toneColors, type Tone } from "../../styles/tone";
import { focusRing, phoneText } from "../../styles/mixins";

export const Grid = styled.div<{ $columns: number }>`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(${(p) => p.$columns}, minmax(0, 1fr));
    gap: ${phone.gapSm};
  }
`;

export const Tile = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    min-width: 0;
    padding: ${phone.gap};
    border: 0;
    border-radius: ${phone.radiusTile};
    background-color: ${phone.tileSoft};
    font: inherit;
    color: ${color.foreground};
    text-align: start;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    /* A lone figure fills the card rather than leaving half of it empty. */
    &:only-child {
      grid-column: 1 / -1;
    }
    &:is(a, button) {
      cursor: pointer;
    }
    &:focus-visible {
      ${focusRing}
    }
  }
`;

export const Label = styled.span<{ $tone: Tone }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-width: 0;
    color: ${(p) => toneColors[p.$tone].onSubtle};
    ${phoneText(phoneType.caption)}
    font-weight: 600;
    overflow-wrap: anywhere;
  }
`;

export const Value = styled.span`
  @layer ui {
    ${phoneText(phoneType.stat)}
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
`;

export const Unit = styled.span`
  @layer ui {
    font-size: ${phoneType.secondary.size};
    font-weight: 500;
    color: ${color.mutedForeground};
  }
`;
