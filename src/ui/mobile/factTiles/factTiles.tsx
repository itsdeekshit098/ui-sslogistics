"use client";

import { Skeleton } from "../../components/skeleton";
import { Grid, Label, Sub, Tile, Value } from "./factTiles.styles";
import type { FactTileProps, FactTilesProps } from "./factTiles.types";

/** Two tiles to a row at the top of a record page (a vehicle's papers and mileage, a loan's figures). */
export function FactTiles({ children }: FactTilesProps) {
  return <Grid data-ui="fact-tiles">{children}</Grid>;
}

/** One figure: a label, the figure, and a line under it. A tile that needs acting on is tinted. */
export function FactTile({ label, value, sub, tone = "default", loading, testId }: FactTileProps) {
  return (
    <Tile $tone={tone} data-tone={tone} data-testid={testId}>
      <Label>{label}</Label>
      <Value $tone={tone}>{loading ? <Skeleton width="5rem" height="1.25rem" /> : value}</Value>
      {(sub || loading) && <Sub>{loading ? <Skeleton width="4rem" height="0.75rem" /> : sub}</Sub>}
    </Tile>
  );
}
