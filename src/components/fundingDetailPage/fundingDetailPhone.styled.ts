import styled from "styled-components";
import { Box } from "@ui/components/box";

/** The four funding actions, two to a row, under the head. */
export const ActionGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--m-gap-sm);

  & > button {
    width: 100%;
  }
`;
