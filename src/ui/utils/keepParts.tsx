import { Fragment, type ReactNode } from "react";
import styled from "styled-components";

/** One part of a "·" line: wraps inside only when it is wider than the line itself. */
const Part = styled.span`
  @layer ui {
    display: inline-block;
    max-width: 100%;
  }
`;

const SEP = " · ";

/**
 * A "Hitech City · 2 × Bus · Last paid 12 Oct" line that breaks only between
 * its parts, never inside one ("2 ×" / "Bus"). Each "·" stays at the end of
 * the part before it. Anything that is not a string with a " · " comes back
 * as it was.
 */
export function keepParts(content: ReactNode): ReactNode {
  if (typeof content !== "string" || !content.includes(SEP)) return content;
  const parts = content.split(SEP);
  return parts.map((part, i) => (
    <Fragment key={i}>
      <Part>{i < parts.length - 1 ? `${part} ·` : part}</Part>
      {i < parts.length - 1 ? " " : null}
    </Fragment>
  ));
}
