import styled from "styled-components";
import { space } from "../../tokens/tokens";

export const End = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: ${space[2]};
    white-space: nowrap;
  }
`;
