export interface MobileTopBarProps {
  className?: string;
  /** The page to name; defaults to the current one. The layout passes the page a tap is going to. */
  path?: string;
  /** A tapped page is on its way: the old page's actions are hidden. */
  pending?: boolean;
}
