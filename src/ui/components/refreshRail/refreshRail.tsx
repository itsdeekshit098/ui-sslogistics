import { Bar, Rail } from "./refreshRail.styles";
import type { RefreshRailProps } from "./refreshRail.types";

/** A thin moving line that says "updating what you see"; nothing while idle. */
export function RefreshRail({ active, label = "Refreshing", className }: RefreshRailProps) {
  if (!active) return null;
  return (
    <Rail data-ui="refresh-rail" role="progressbar" aria-label={label} className={className}>
      <Bar />
    </Rail>
  );
}
