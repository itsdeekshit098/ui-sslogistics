import styled from "styled-components";
import { toneColors, type Tone } from "../../styles/tone";
import { desktop } from "../../tokens/tokens";

export const Root = styled.span<{ $tone: Tone }>`
  @layer ui {
    display: inline-flex;
    width: 2.25rem;
    height: 2.25rem;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: ${desktop.radiusBox};
    background-color: ${({ $tone }) => toneColors[$tone].subtle};
    color: ${({ $tone }) => toneColors[$tone].onSubtle};
    & > svg {
      width: 1.125rem;
      height: 1.125rem;
    }
  }
`;
