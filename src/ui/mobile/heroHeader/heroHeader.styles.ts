import styled, { css } from "styled-components";
import { phone, phoneType } from "../../tokens/tokens";
import { phoneText } from "../../styles/mixins";

/** How far a card rises into the hero, and the room the hero leaves for it. */
const RISE = "4.75rem";

export const Root = styled.header<{ $overlap: boolean }>`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 1.125rem;
    padding: calc(env(safe-area-inset-top, 0px) + ${phone.gap}) ${phone.gutter} ${phone.gapLg};
    background-color: ${phone.heroBg};
    color: ${phone.onNavy};
    ${(p) =>
      p.$overlap &&
      css`
        padding-bottom: calc(${RISE} + ${phone.gapLg});
      `}
  }
`;

export const Top = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${phone.gap};
    min-width: 0;
  }
`;

export const Actions = styled.div`
  @layer ui {
    display: flex;
    flex: none;
    align-items: center;
    gap: ${phone.gapSm};
    margin-left: auto;
  }
`;

export const Heading = styled.div`
  @layer ui {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
`;

export const Eyebrow = styled.p`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.secondary)}
    color: ${phone.onNavyMuted};
  }
`;

export const Title = styled.h1`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.title)}
    letter-spacing: -0.03rem;
    overflow-wrap: anywhere;
  }
`;

export const Brand = styled.div`
  @layer ui {
    display: flex;
    flex: 1;
    align-items: center;
    gap: ${phone.gap};
    min-width: 0;
  }
`;

export const BrandMark = styled.span`
  @layer ui {
    display: inline-flex;
    flex: none;
    width: ${phone.iconTile};
    height: ${phone.iconTile};
    overflow: hidden;
    border-radius: ${phone.radiusIcon};
    & > * {
      width: 100%;
      height: 100%;
    }
  }
`;

export const BrandText = styled.span`
  @layer ui {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
`;

export const BrandName = styled.span`
  @layer ui {
    ${phoneText(phoneType.row)}
    font-weight: 700;
  }
`;

export const BrandSub = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 400;
    color: ${phone.onNavyMuted};
  }
`;

/** Wraps the card that rises into a hero with `overlap`. */
export const HeroOverlap = styled.div`
  @layer ui {
    position: relative;
    margin: calc(-1 * ${RISE}) ${phone.gutter} 0;
  }
`;
