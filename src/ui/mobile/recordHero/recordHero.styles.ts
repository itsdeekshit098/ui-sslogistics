import styled from "styled-components";
import { phone, phoneType } from "../../tokens/tokens";
import { toneColors } from "../../styles/tone";
import { phoneText } from "../../styles/mixins";

/* The navy head of a record page on a phone (a loan, a funding, a client). */
export const Card = styled.section`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: ${phone.gap};
    min-width: 0;
    padding: ${phone.gapLg};
    border-radius: ${phone.radiusHeroCard};
    background-color: ${phone.summaryBg};
    color: ${phone.onNavy};
  }
`;

export const Top = styled.div`
  @layer ui {
    display: flex;
    align-items: flex-start;
    gap: ${phone.gapSm};
  }
`;

export const Heading = styled.div`
  @layer ui {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
  }
`;

export const Eyebrow = styled.span`
  @layer ui {
    ${phoneText(phoneType.secondary)}
    color: ${phone.onNavyMuted};
  }
`;

export const Title = styled.h2`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.title)}
    letter-spacing: -0.02rem;
    overflow-wrap: anywhere;
  }
`;

export const Subtitle = styled.span`
  @layer ui {
    ${phoneText(phoneType.secondary)}
    color: ${phone.onNavyMuted};
  }
`;

export const Value = styled.span`
  @layer ui {
    ${phoneText(phoneType.hero)}
    letter-spacing: -0.03rem;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
`;

export const Tiles = styled.div.attrs<{ $count: number }>((p) => ({
  style: { "--tiles": String(Math.max(1, Math.min(3, p.$count))) } as React.CSSProperties,
}))<{ $count: number }>`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(var(--tiles), minmax(0, 1fr));
    gap: ${phone.gapSm};
  }
`;

export const Tile = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
    padding: ${phone.gapSm} ${phone.gap};

    [data-count="3"] & {
      padding-inline: ${phone.gapSm};
    }
    border-radius: ${phone.radiusIcon};
    background-color: ${phone.navyRaised};
  }
`;

export const TileValue = styled.span`
  @layer ui {
    ${phoneText(phoneType.row)}
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    /* Three to a row: a step smaller, so a lakh figure stays on one line. */
    [data-count="3"] & {
      ${phoneText(phoneType.secondary)}
      font-weight: 700;
    }
  }
`;

export const TileLabel = styled.span`
  @layer ui {
    ${phoneText(phoneType.small)}
    font-weight: 400;
    color: ${phone.onNavyMuted};
  }
`;

export const Note = styled.p<{ $tone: "danger" | "plain" }>`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${phone.gapSm};
    margin: 0;
    padding: ${phone.gapSm} ${phone.gap};
    border-radius: ${phone.radiusIcon};
    background-color: ${(p) => (p.$tone === "danger" ? toneColors.danger.subtle : phone.navyRaised)};
    color: ${(p) => (p.$tone === "danger" ? toneColors.danger.onSubtle : phone.onNavy)};
    ${phoneText(phoneType.secondary)}
    font-weight: 500;
    overflow-wrap: anywhere;

    & > svg {
      flex-shrink: 0;
    }
  }
`;

export const Progress = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }
`;

export const Track = styled.div`
  @layer ui {
    height: 0.375rem;
    overflow: hidden;
    border-radius: ${phone.radiusPill};
    background-color: ${phone.navyRaised};
  }
`;

export const Fill = styled.div.attrs<{ $percent: number }>((p) => ({
  style: { "--fill": `${Math.max(0, Math.min(100, p.$percent))}%` } as React.CSSProperties,
}))<{ $percent: number }>`
  @layer ui {
    width: var(--fill);
    height: 100%;
    border-radius: inherit;
    background-color: ${toneColors.success.accent};
  }
`;

export const Ends = styled.div`
  @layer ui {
    display: flex;
    justify-content: space-between;
    gap: ${phone.gapSm};
    ${phoneText(phoneType.small)}
    font-weight: 400;
    color: ${phone.onNavyMuted};
  }
`;
