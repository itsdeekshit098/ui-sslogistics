export interface MobileBottomNavProps {
  /** Whether the Menu screen is open; its tab shows as current then. */
  menuOpen: boolean;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  /** Red counts by page href ("/admin/trip-bookings": 1). Zero or missing shows none. */
  counts?: Record<string, number>;
  /** The page whose tab is current; defaults to the current one. The layout passes the page a tap is going to. */
  path?: string;
}
