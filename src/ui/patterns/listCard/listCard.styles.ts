import styled from "styled-components";
import { color, desktop, desktopType, space } from "../../tokens/tokens";
import { desktopText } from "../../styles/mixins";

/** One white card that holds a list: its tabs or chips, the table, its foot. */
export const Card = styled.section`
  @layer ui {
    min-width: 0;
    border: 1px solid ${color.border};
    border-radius: ${desktop.radiusCard};
    background-color: ${color.card};
    /* The table inside is drawn edge to edge: this card is its frame. */
    & [data-ui="enterprise-table"] > div {
      border: 0;
      border-radius: 0;
    }
  }
`;

export const Bar = styled.div<{ $tabs: boolean }>`
  @layer ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: ${space[4]};
    row-gap: ${space[3]};
    padding: ${(p) => (p.$tabs ? `0 ${space[5]}` : `${space[3]} ${space[5]}`)};
    border-bottom: 1px solid ${color.border};
    & > :first-child {
      min-width: 0;
    }
  }
`;

export const Tools = styled.div<{ $tabs: boolean }>`
  @layer ui {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    gap: ${space[2]};
    min-width: 0;
    ${(p) => p.$tabs && `padding-block: ${space[2]};`}
    margin-left: auto;
  }
`;

export const SearchSlot = styled.div<{ $wide: boolean }>`
  @layer ui {
    width: ${(p) => (p.$wide ? "17.5rem" : "15rem")};
    min-width: 10rem;
    @media (width >= 80rem) {
      width: 18rem;
    }
  }
`;

export const Head = styled.div<{ $plain: boolean }>`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${space[4]};
    padding: ${space[4]} ${space[5]};
    ${(p) => (p.$plain ? `padding-bottom: 0;` : `border-bottom: 1px solid ${color.border};`)}
  }
`;

export const HeadTitle = styled.h2`
  @layer ui {
    margin: 0;
    ${desktopText(desktopType.section)}
  }
`;

export const HeadNote = styled.p`
  @layer ui {
    margin: ${space[0.5]} 0 0;
    ${desktopText(desktopType.small)}
    color: ${color.mutedForeground};
  }
`;

export const Foot = styled.div`
  @layer ui {
    padding: ${space[3]} ${space[5]};
    border-top: 1px solid ${desktop.lineSoft};
    ${desktopText(desktopType.small)}
    color: ${color.mutedForeground};
    font-variant-numeric: tabular-nums;
  }
`;

export const Pager = styled.div`
  @layer ui {
    padding: ${space[3]} ${space[5]};
    border-top: 1px solid ${desktop.lineSoft};
  }
`;

export const Body = styled.div`
  @layer ui {
    padding: ${space[4]} ${space[5]} ${space[5]};
    ${desktopText(desktopType.body)}
  }
`;
