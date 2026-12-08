"use client";

import { forwardRef } from "react";
import { Tile } from "./iconTile.styles";
import type { IconTileProps } from "./iconTile.types";

/** First letters of the first two words: "Srinivas Goud" → "SG". */
export function initialsOf(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

/**
 * The tinted square at the start of a phone row, a sheet item or a quick
 * action: an icon, or a person's initials, on the tone's soft tint.
 * Decorative: the row beside it carries the words.
 */
export const IconTile = forwardRef<HTMLSpanElement, IconTileProps>(function IconTile(
  { icon, initials, tone = "neutral", variant = "tint", size = "default", round = false, ...props },
  ref,
) {
  return (
    <Tile
      ref={ref}
      data-ui="icon-tile"
      aria-hidden="true"
      $tone={tone}
      $variant={variant}
      $size={size}
      $round={round}
      {...props}
    >
      {icon ?? (initials ? initialsOf(initials) : null)}
    </Tile>
  );
});
