import styled from "styled-components";
import { color, radius, space } from "../../tokens/tokens";
import { text } from "../../styles/mixins";
import { toneColors, type Tone } from "../../styles/tone";

export const Root = styled.span`
  @layer ui {
    display: inline-flex;
    align-items: center;
    gap: ${space[2]};
    ${text("sm")}
    color: ${color.foreground};
  }
`;

/** A small solid dot: status at a glance, in a table cell or beside a name. Never animated. */
export const Dot = styled.span<{ $tone: Tone }>`
  @layer ui {
    flex-shrink: 0;
    width: ${space[2]};
    height: ${space[2]};
    border-radius: ${radius.full};
    background-color: ${(p) => toneColors[p.$tone].accent};
  }
`;
