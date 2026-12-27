"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";

/** A desktop page: its heading, figures and cards, 20px apart. */
export const DeskPage = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1.25rem;
`;

/** Figures side by side under a page's heading, all the same width. */
export const StatGrid = styled(Box)<{ $columns: number }>`
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(${(p) => p.$columns}, minmax(0, 1fr));

  @media (width < 64rem) {
    grid-template-columns: repeat(${(p) => (p.$columns > 3 ? 2 : p.$columns)}, minmax(0, 1fr));
  }
`;

/** A form's fields, two or three to a row on a desktop. */
export const FieldRow = styled(Box)<{ $columns?: number }>`
  display: grid;
  align-items: start;
  gap: 1rem;
  grid-template-columns: repeat(${(p) => p.$columns ?? 2}, minmax(0, 1fr));
`;

/** Parts of a form, one under the other. */
export const FieldStack = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1rem;
`;
