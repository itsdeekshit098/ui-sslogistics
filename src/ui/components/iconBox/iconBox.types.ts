import type { HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface IconBoxProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  tone?: Tone;
  /** The icon; it is drawn at 18px whatever size it was given. */
  children: ReactNode;
}
