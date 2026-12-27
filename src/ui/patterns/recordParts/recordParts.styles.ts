import styled, { css } from "styled-components";
import { color, desktop, desktopType, fontWeight, space } from "../../tokens/tokens";
import { desktopText } from "../../styles/mixins";
import { toneColors, type Tone } from "../../styles/tone";

export const Stack = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[4]};
  }
`;

export const Row = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-start;
    gap: ${space[3]};
    & > svg {
      flex-shrink: 0;
      width: 1.125rem;
      height: 1.125rem;
      margin-top: ${space[0.5]};
      color: ${color.mutedForeground};
    }
  }
`;

export const RowText = styled.div`
  @layer ui {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

export const RowTitle = styled.div`
  @layer ui {
    ${desktopText(desktopType.strong)}
  }
`;

export const RowSub = styled.div<{ $tone?: Tone }>`
  @layer ui {
    ${desktopText(desktopType.small)}
    color: ${(p) => (p.$tone ? toneColors[p.$tone].onSubtle : color.mutedForeground)};
  }
`;

export const Box = styled.div`
  @layer ui {
    padding: ${space[4]};
    border-radius: ${desktop.radiusBox};
    background-color: ${desktop.foot};
  }
`;

export const BoxTitle = styled.h3`
  @layer ui {
    margin: 0 0 ${space[2.5]};
    ${desktopText(desktopType.strong)}
  }
`;

export const LineList = styled.dl`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${space[2.5]};
    margin: 0;
  }
`;

export const Line = styled.div<{ $total?: boolean }>`
  @layer ui {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${space[4]};
    ${desktopText(desktopType.body)}
    & > dt {
      color: ${color.mutedForeground};
    }
    & > dd {
      margin: 0;
      font-weight: ${fontWeight.semibold};
      text-align: right;
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }
    ${(p) =>
      p.$total &&
      css`
        &:not(:first-child) {
          padding-top: ${space[3]};
          border-top: 1px solid ${color.border};
        }
        & > dt {
          font-weight: ${fontWeight.semibold};
          color: ${color.foreground};
        }
        & > dd {
          font-size: 1.375rem;
          line-height: 1.75rem;
        }
      `}
  }
`;

export const Value = styled.span<{ $tone?: Tone }>`
  @layer ui {
    ${(p) => p.$tone && p.$tone !== "neutral" && `color: ${toneColors[p.$tone].onSubtle};`}
  }
`;

export const Bar = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-end;
    gap: ${space[8]};
    padding: ${space[4]} ${space[5]};
    border-radius: ${desktop.radiusBox};
    background-color: ${desktop.foot};
    font-variant-numeric: tabular-nums;
    & > :last-child:not(:first-child) {
      margin-left: auto;
      text-align: right;
    }
  }
`;

export const BarLabel = styled.div`
  @layer ui {
    ${desktopText(desktopType.small)}
    color: ${color.mutedForeground};
  }
`;

export const BarValue = styled.div<{ $big: boolean; $tone?: Tone }>`
  @layer ui {
    font-size: ${(p) => (p.$big ? "1.375rem" : "1.125rem")};
    line-height: 1.75rem;
    font-weight: ${fontWeight.semibold};
    ${(p) => p.$tone && p.$tone !== "neutral" && `color: ${toneColors[p.$tone].onSubtle};`}
  }
`;

export const Edge = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[3.5]};
    padding: ${space[3.5]} ${space[4]};
    border: 1px solid ${color.border};
    border-radius: ${desktop.radiusBox};
  }
`;
