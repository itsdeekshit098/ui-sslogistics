import type { ElementType, HTMLAttributes, ReactNode } from "react";
import type { Tone } from "../../styles/tone";

export interface TileGridItem {
  /** A stable key (the page's href, say). */
  id: string;
  label: ReactNode;
  icon: ReactNode;
  /** The tile's tint. Defaults to `neutral`. */
  tone?: Tone;
  /** `filled` for the one main action ("Book trip"), `plain` for a white tile on the grey page, `tint` otherwise. */
  variant?: "tint" | "filled" | "plain";
  href?: string;
  onClick?: () => void;
  /** A red count of what is waiting there. Zero or missing shows none. */
  count?: number;
  /** Read out with the count: "4 need attention". */
  countLabel?: string;
  testId?: string;
}

export interface TileGridProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  items: TileGridItem[];
  /** Tiles per row. Defaults to 4; the grid never scrolls sideways. */
  columns?: 3 | 4;
  /** `md` 52px tiles (the More screen), `lg` 56px (Home's quick actions). */
  size?: "md" | "lg";
  /** The link element for `href`, e.g. `next/link`'s `Link`. Defaults to `<a>`. */
  linkAs?: ElementType;
  /** Marks the tile whose `id` matches as the current page. */
  currentId?: string;
}
