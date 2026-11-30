import styled from "styled-components";

/** Lets the text shrink inside a flex row as well as a table cell. */
export const Wrap = styled.div<{ $maxWidth?: string }>`
  @layer ui {
    min-width: 0;
    max-width: 100%;

    @media (min-width: 768px) {
      ${(p) => p.$maxWidth && `max-width: ${p.$maxWidth};`}
    }
  }
`;

/* Cut off from `md` up only: a phone has no hover to read the rest, so there the text wraps. */
export const Text = styled.span`
  @layer ui {
    display: block;
    min-width: 0;

    @media (min-width: 768px) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
`;
