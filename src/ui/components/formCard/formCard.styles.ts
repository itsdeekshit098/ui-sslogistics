import styled, { css } from "styled-components";
import { color, desktopType, phone, phoneType } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { desktopText, phoneText } from "../../styles/mixins";

/*
 * Desktop: nothing of its own (`display: contents`), so a form keeps its
 * layout. A phone sheet: a white card with a heading, one per section, on
 * the sheet's grey (the v2 design).
 */
export const Card = styled.div<{ $order?: number }>`
  @layer ui {
    display: contents;

    ${media.narrow} {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: ${phone.radiusCard};
      background-color: ${color.card};
      ${(p) =>
        p.$order != null &&
        css`
          order: ${p.$order};
        `}
    }
  }
`;

export const Head = styled.div`
  @layer ui {
    display: none;

    ${media.narrow} {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: -0.25rem;
    }
  }
`;

export const Titles = styled.div`
  @layer ui {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
  }
`;

export const Title = styled.h3`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.section)}
    color: ${color.foreground};
  }
`;

export const Description = styled.p`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.secondary)}
    color: ${color.mutedForeground};
  }
`;

export const WideTitle = styled.h3`
  @layer ui {
    margin: 0;
    ${desktopText(desktopType.strong)}
    color: ${color.mutedForeground};
    ${media.phone} {
      display: none;
    }
  }
`;
