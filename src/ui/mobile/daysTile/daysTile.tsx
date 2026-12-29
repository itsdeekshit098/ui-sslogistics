import { Count, Tile, Unit } from "./daysTile.styles";
import type { DaysTileProps } from "./daysTile.types";

/**
 * How many days late something is, or how many are left, as a small box at the
 * start of a row. The box's colour says which; the row's words say what.
 */
export function DaysTile({ days, tone = "warning", meaning, ...props }: DaysTileProps) {
  const unit = days === 1 ? "day" : "days";
  return (
    <Tile data-ui="days-tile" $tone={tone} role="img" aria-label={days === 0 ? "Today" : `${days} ${unit} ${meaning}`} {...props}>
      {days === 0 ? (
        <Unit aria-hidden="true">Today</Unit>
      ) : (
        <>
          <Count aria-hidden="true" $long={days > 999}>
            {days}
          </Count>
          <Unit aria-hidden="true">{unit}</Unit>
        </>
      )}
    </Tile>
  );
}
