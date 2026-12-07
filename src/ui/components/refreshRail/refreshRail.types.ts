export interface RefreshRailProps {
  /** Shows the moving line; when false the rail takes no space. */
  active: boolean;
  /** Read out while active (default "Refreshing"). */
  label?: string;
  className?: string;
}
