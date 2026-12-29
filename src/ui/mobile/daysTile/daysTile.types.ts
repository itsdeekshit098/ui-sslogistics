import type { HTMLAttributes } from "react";
import type { Tone } from "../../styles/tone";

export interface DaysTileProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Whole days late, or to go. 0 reads "Today". */
  days: number;
  /** `danger` late, `warning` to pay or renew soon, `primary` a trip. */
  tone?: Tone;
  /** What the number means, for a screen reader: "late" or "to go". */
  meaning: string;
}
