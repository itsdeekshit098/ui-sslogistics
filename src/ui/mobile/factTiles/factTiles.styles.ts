import styled, { css } from "styled-components";
import { toneColors } from "../../styles/tone";
import { phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";
import type { FactTone } from "./factTiles.types";

export const Grid = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }
`;

const TINT: Partial<Record<FactTone, "danger" | "warning">> = { danger: "danger", warning: "warning" };

export const Tile = styled.div<{ $tone: FactTone }>`
  @layer ui {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.75rem 0.875rem;
    border-radius: ${phone.radiusCard};
    background-color: var(--card);
    box-shadow: ${phone.cardShadow};
    color: var(--foreground);
    ${(p) => {
      const tint = TINT[p.$tone];
      return (
        tint &&
        css`
          background-color: ${toneColors[tint].subtle};
          box-shadow: none;
          color: ${toneColors[tint].onSubtle};
        `
      );
    }}
  }
`;

export const Label = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 500;
    color: var(--muted-foreground);
    [data-tone="danger"] > &,
    [data-tone="warning"] > & {
      color: inherit;
    }
  }
`;

export const Value = styled.span<{ $tone: FactTone }>`
  @layer ui {
    ${phoneText(phoneType.section)}
    font-size: 1.25rem;
    line-height: 1.625rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: break-word;
    ${(p) => p.$tone === "success" && css`color: ${toneColors.success.onSubtle};`}
  }
`;

export const Sub = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    color: var(--muted-foreground);
    [data-tone="danger"] > &,
    [data-tone="warning"] > & {
      color: inherit;
    }
  }
`;
