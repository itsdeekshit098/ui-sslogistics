import type { HTMLAttributes } from "react";
import type { Tone } from "../../styles/tone";

export interface DateTileProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** A date-only string, `YYYY-MM-DD`; read as a calendar day, never shifted by time zone. */
  date: string;
  /** What the day means: `success` on the road, `primary` booked, `warning` to close, `neutral` closed, `danger` cancelled. */
  tone?: Tone;
}
