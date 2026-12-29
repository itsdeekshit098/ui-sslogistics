import styled, { css } from "styled-components";
import { color, phone, phoneType, shadow } from "../../tokens/tokens";
import { media } from "../../tokens/media";
import { phoneText, playOnce } from "../../styles/mixins";
import { awayWhileTyping } from "../../styles/keyboard";
import { enterFrom } from "../../tokens/keyframes";

const rise = enterFrom({ y: "0.5rem", opacity: 0 });

/**
 * A card floating just above the bottom bar, on the page's edges. Fixed, not
 * sticky: the page reserves its height (`--m-action-bar`, read by
 * globals.css), so no row can sit under it.
 */
export const Bar = styled.div`
  @layer ui {
    position: fixed;
    left: ${phone.gutter};
    right: ${phone.gutter};
    bottom: calc(var(--mobile-bottom-clearance, 0px) + ${phone.bottomNav} + ${phone.gapSm});
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: ${phone.gapSm};
    padding: ${phone.gap};
    border: 1px solid ${color.border};
    border-radius: ${phone.radiusCard};
    background-color: ${color.card};
    color: ${color.foreground};
    box-shadow: ${shadow.xl};
    ${playOnce(rise)}
    ${awayWhileTyping}
  }
`;

export const Row = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${phone.gapSm};
  }
`;

export const Summary = styled.div`
  @layer ui {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
`;

export const Headline = styled.span`
  @layer ui {
    ${phoneText(phoneType.body)}
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
`;

export const Detail = styled.span`
  @layer ui {
    ${phoneText(phoneType.caption)}
    font-weight: 400;
    color: ${color.mutedForeground};
  }
`;

export const Buttons = styled.div<{ $fill?: boolean }>`
  @layer ui {
    display: flex;
    flex: ${(p) => (p.$fill ? "1" : "none")};
    align-items: center;
    gap: ${phone.gapSm};

    ${(p) => (p.$fill ? "& > * { flex: 1 1 0; min-width: 0; }" : "")}

    /* The narrowest phones: each button takes the room its words need. */
    ${(p) =>
      p.$fill &&
      css`
        ${media.smallPhone} {
          & > * {
            flex: 1 1 auto;
            padding-inline: 0.5rem;
          }
        }
      `}
  }
`;

export const Problem = styled.p`
  @layer ui {
    margin: 0;
    ${phoneText(phoneType.small)}
    font-weight: 400;
    color: ${color.destructive};
  }
`;

export const Done = styled.p`
  @layer ui {
    display: flex;
    min-height: ${phone.btnSm};
    align-items: center;
    gap: ${phone.gapSm};
    margin: 0;
    ${phoneText(phoneType.body)}
    font-weight: 600;
    color: ${color.successSubtleForeground};
  }
`;
