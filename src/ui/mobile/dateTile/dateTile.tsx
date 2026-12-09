import { Day, Small, Tile } from "./dateTile.styles";
import type { DateTileProps } from "./dateTile.types";

function part(date: string, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/**
 * A day drawn as a small calendar leaf (weekday, day, month), so a list of
 * trips scans like a diary. Tinted by what the day means.
 */
export function DateTile({ date, tone = "primary", ...props }: DateTileProps) {
  const weekday = part(date, { weekday: "short" });
  const day = part(date, { day: "numeric" });
  const month = part(date, { month: "short" });
  return (
    <Tile data-ui="date-tile" $tone={tone} aria-label={`${weekday} ${day} ${month}`} role="img" {...props}>
      <Small aria-hidden="true">{weekday}</Small>
      <Day aria-hidden="true">{day}</Day>
      <Small aria-hidden="true">{month}</Small>
    </Tile>
  );
}
