"use client";

import { forwardRef } from "react";
import { IconTile } from "../iconTile";
import { Count, Grid, IconWrap, Item, Label, Tile } from "./tileGrid.styles";
import type { TileGridProps } from "./tileGrid.types";

/**
 * A grid of tinted icon tiles with a label under each: Home's quick actions
 * and the More screen's modules. A tile may carry a red count of what is
 * waiting there. Columns share the width evenly, so the grid fits every phone
 * from 320 to 430 wide; labels wrap rather than being cut off.
 */
export const TileGrid = forwardRef<HTMLUListElement, TileGridProps>(function TileGrid(
  { items, columns = 4, size = "md", linkAs, currentId, ...props },
  ref,
) {
  return (
    <Grid ref={ref} data-ui="tile-grid" $columns={columns} {...props}>
      {items.map((item) => {
        const count = item.count ?? 0;
        const tileProps = item.href
          ? { as: linkAs ?? "a", href: item.href, onClick: item.onClick }
          : { as: "button" as const, type: "button" as const, onClick: item.onClick };
        return (
          <Item key={item.id}>
            <Tile
              {...tileProps}
              data-testid={item.testId}
              aria-current={currentId === item.id ? "page" : undefined}
            >
              <IconWrap>
                <IconTile icon={item.icon} tone={item.tone ?? "neutral"} variant={item.variant ?? "tint"} size={size} />
                {count > 0 && (
                  <Count aria-label={`${count} ${item.countLabel ?? "need attention"}`}>{count > 99 ? "99+" : count}</Count>
                )}
              </IconWrap>
              <Label>{item.label}</Label>
            </Tile>
          </Item>
        );
      })}
    </Grid>
  );
});
