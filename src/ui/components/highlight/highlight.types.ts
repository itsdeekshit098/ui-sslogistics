import type { HTMLAttributes } from "react";

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export interface HighlightProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The full text to show. */
  text: string;
  /** What the user searched for; the first match in `text` is marked. Capitals and spaces are ignored. */
  query: string;
}
