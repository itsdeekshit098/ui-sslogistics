"use client";

import { Skeleton } from "../../components/skeleton";
import { phone } from "../../tokens/tokens";
import { Body, Main, Root } from "./listRow.styles";
import type { ListRowSkeletonProps } from "./listRow.types";

/**
 * A list row still loading: the icon square, a title line and a shorter line,
 * at the real row's height, so a card of rows keeps its shape while it loads.
 */
export function ListRowSkeleton({ lines = 1, variant = "default", ...props }: ListRowSkeletonProps) {
  const bare = variant === "bare";
  return (
    <Root data-ui="list-row" aria-hidden="true" $bare={bare} $disabled={false} {...props}>
      <Main $bare={bare} $interactive={false}>
        <Skeleton width={phone.iconTile} height={phone.iconTile} borderRadius={phone.radiusIcon} />
        <Body>
          <Skeleton width="55%" height="1rem" />
          {Array.from({ length: lines }).map((_, i) => (
            <Skeleton key={i} width={i === 0 ? "75%" : "40%"} height="0.875rem" />
          ))}
        </Body>
      </Main>
    </Root>
  );
}
