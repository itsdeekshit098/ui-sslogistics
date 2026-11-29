import type { HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface StatusDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** What the status means; the dot takes that tone's colour. */
  tone?: Tone;
  /** The word next to the dot. Without it, give the dot an `aria-label`. */
  children?: ReactNode;
}
