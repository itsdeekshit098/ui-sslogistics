import type { ElementType, HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface StatTile {
  id: string;
  /** What the figure is ("Trips"), 12/600 in the tone's colour, beside the icon. */
  label: ReactNode;
  /** The figure, 24/700, tabular numbers ("4/8", "1,240"). */
  value: ReactNode;
  /** Quieter words after the figure ("on road", "L"). */
  unit?: ReactNode;
  icon?: ReactNode;
  tone?: Tone;
  href?: string;
  onClick?: () => void;
  testId?: string;
}

export interface StatTilesProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  stats: StatTile[];
  /** Tiles per row. Defaults to 2. */
  columns?: 2 | 3;
  /** Draws a placeholder where each value goes, keeping the labels. */
  loading?: boolean;
  /** The link element for `href`, e.g. `next/link`'s `Link`. Defaults to `<a>`. */
  linkAs?: ElementType;
}
