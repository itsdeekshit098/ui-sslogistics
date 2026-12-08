"use client";

import { forwardRef } from "react";
import { Skeleton } from "../../components/skeleton";
import { Grid, Label, Tile, Unit, Value } from "./statTiles.styles";
import type { StatTilesProps } from "./statTiles.types";

/**
 * Small figure tiles on a soft grey ground, two to a row: an icon and a label
 * in the tone's colour, then the figure with its unit. Home's "Today" card.
 * A tile with `href` or `onClick` opens the page behind the figure.
 */
export const StatTiles = forwardRef<HTMLDivElement, StatTilesProps>(function StatTiles(
  { stats, columns = 2, loading = false, linkAs, ...props },
  ref,
) {
  return (
    <Grid ref={ref} data-ui="stat-tiles" $columns={columns} {...props}>
      {stats.map((s) => {
        const as = s.href ? (linkAs ?? "a") : s.onClick ? "button" : "div";
        return (
          <Tile
            key={s.id}
            as={as}
            href={s.href}
            onClick={s.onClick}
            type={as === "button" ? "button" : undefined}
            data-testid={s.testId}
          >
            <Label $tone={s.tone ?? "neutral"}>
              {s.icon}
              {s.label}
            </Label>
            {loading ? (
              <Skeleton width="60%" height="1.875rem" />
            ) : (
              <Value>
                {s.value}
                {s.unit != null && <Unit> {s.unit}</Unit>}
              </Value>
            )}
          </Tile>
        );
      })}
    </Grid>
  );
});
