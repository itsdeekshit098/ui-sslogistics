"use client";

import styled from "styled-components";
import { wideForm, wideRow } from "@ui/styles/mixins";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { Button } from "@ui/components/button";

/* A column with 1rem between rows. A gap rather than margins, because the
   phone cards (FormCard) sit between this and the rows and are
   display: contents on desktop, where a margin on them would do nothing. */
export const Box2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  @media (max-width: 639.98px) {
    gap: 0.75rem;
  }
  ${wideForm}
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  ${wideRow}
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const StyledButton = styled(Button)`
  height: auto;
  width: fit-content;
  justify-content: flex-start;
  padding: 0rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;
