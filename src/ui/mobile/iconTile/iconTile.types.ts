import type { HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export type IconTileSize = "sm" | "default" | "md" | "lg";

export interface IconTileProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The icon inside the square, for example `<FuelIcon size={20} />`. */
  icon?: ReactNode;
  /** A name whose initials show instead of an icon ("Srinivas Goud" → "SG"). */
  initials?: string;
  /** The tint: what the row or tile means. Defaults to `neutral` (grey). */
  tone?: Tone;
  /** `filled` is the tone's solid colour with white on it (the "Book trip" action); `tint` is the soft tint (default). */
  variant?: "tint" | "filled" | "plain";
  /** `sm` 32px, `default` 40px (list rows), `md` 52px (the More grid), `lg` 56px (quick actions). */
  size?: IconTileSize;
  /** Round instead of a rounded square (people). */
  round?: boolean;
}
